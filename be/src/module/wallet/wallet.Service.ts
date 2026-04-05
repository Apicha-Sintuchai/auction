import { db } from "../../db";
import { depositType, withdrawType } from "./wallet.Model";

export abstract class walletService {

    static async getWallet(userId: string) {
        const wallet = await db.wallet.findUnique({
            where: { userId },
        });

        if (!wallet) throw new Error("ไม่พบกระเป๋าเงิน");

        return wallet;
    }

    static async getTransactions(userId: string) {
        const wallet = await db.wallet.findUnique({ where: { userId } });
        if (!wallet) throw new Error("ไม่พบกระเป๋าเงิน");

        return db.walletTransaction.findMany({
            where: { walletId: wallet.id },
            orderBy: { createdAt: "desc" },
        });
    }

    static async deposit(userId: string, body: depositType) {
        const wallet = await db.wallet.findUnique({ where: { userId } });
        if (!wallet) throw new Error("ไม่พบกระเป๋าเงิน");

        return db.walletTransaction.create({
            data: {
                type: "DEPOSIT",
                amount: body.amount,
                balanceAfter: wallet.balance,
                status: "PENDING",
                slipUrl: body.slipUrl,
                walletId: wallet.id,
            },
        });
    }

    static async withdraw(userId: string, body: withdrawType) {
        const wallet = await db.wallet.findUnique({ where: { userId } });
        if (!wallet) throw new Error("ไม่พบกระเป๋าเงิน");

        if (wallet.balance < body.amount) throw new Error("ยอดเงินไม่เพียงพอ");

        return db.walletTransaction.create({
            data: {
                type: "WITHDRAWAL",
                amount: body.amount,
                balanceAfter: wallet.balance - body.amount,
                status: "PENDING",
                walletId: wallet.id,
            },
        });
    }

    // Admin: ดึง transactions ที่ยัง PENDING ทั้งหมด
    static async getPendingTransactions() {
        return db.walletTransaction.findMany({
            where: { status: "PENDING" },
            include: {
                wallet: {
                    include: { user: { select: { id: true, username: true } } },
                },
            },
            orderBy: { createdAt: "desc" },
        });
    }

    // Admin: อนุมัติ/ปฏิเสธ deposit
    static async approveTransaction(txId: string, adminId: string, approve: boolean) {
        const tx = await db.walletTransaction.findUnique({ where: { id: txId } });
        if (!tx) throw new Error("ไม่พบรายการ");
        if (tx.status !== "PENDING") throw new Error("รายการนี้ถูกดำเนินการแล้ว");

        if (approve && tx.type === "DEPOSIT") {
            const wallet = await db.wallet.findUnique({ where: { id: tx.walletId } });
            if (!wallet) throw new Error("ไม่พบกระเป๋าเงิน");

            await db.wallet.update({
                where: { id: wallet.id },
                data: { balance: { increment: tx.amount } },
            });

            return db.walletTransaction.update({
                where: { id: txId },
                data: {
                    status: "APPROVED",
                    approvedBy: adminId,
                    approvedAt: new Date(),
                    balanceAfter: wallet.balance + tx.amount,
                },
            });
        }

        return db.walletTransaction.update({
            where: { id: txId },
            data: { status: "REJECTED" },
        });
    }
}

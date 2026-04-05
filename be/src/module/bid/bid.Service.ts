import { db } from "../../db";
import { placeBidType } from "./bid.Model";
import { wsManager } from "./bid.ws";

const SOFT_CLOSE_WINDOW_MS = 5 * 60 * 1000; // 5 นาที
const SOFT_CLOSE_EXTEND_MS = 5 * 60 * 1000; // ต่อเวลาออก 5 นาที
const AUTO_BID_MAX_ROUNDS = 20;              // กันวนไม่สิ้นสุด

export abstract class bidService {

    static async getBidsByAuction(auctionId: string) {
        return db.bid.findMany({
            where: { auctionId },
            include: { bidder: { select: { id: true, username: true } } },
            orderBy: { amount: "desc" },
        });
    }

    static async getMyBids(userId: string) {
        return db.bid.findMany({
            where: { bidderId: userId },
            include: { auction: true },
            orderBy: { createdAt: "desc" },
        });
    }

    // ─── Core bid logic (ใช้ทั้ง manual bid และ auto-bid) ───────────────────
    private static async _executeBid(
        auctionId: string,
        bidderId: string,
        amount: number,
        isAutoBid: boolean,
        maxAmount: number | null,
    ) {
        const auction = await db.auction.findUnique({ where: { id: auctionId } });
        if (!auction) throw new Error("ไม่พบการประมูล");
        if (auction.status !== "ACTIVE") throw new Error("การประมูลยังไม่เปิด หรือปิดแล้ว");

        // *** ตรวจสอบ endTime จริง (ไม่ใช่แค่ status) ***
        const now = new Date();
        if (now >= auction.endTime) throw new Error("การประมูลสิ้นสุดแล้ว");

        if (auction.sellerId === bidderId) throw new Error("ไม่สามารถประมูลสินค้าของตัวเองได้");

        const minRequired = auction.currentPrice + auction.minBidStep;
        if (amount < minRequired) throw new Error(`ต้องเสนอราคาอย่างน้อย ${minRequired} บาท`);

        // ตรวจสอบ wallet
        const wallet = await db.wallet.findUnique({ where: { userId: bidderId } });
        if (!wallet) throw new Error("ไม่พบกระเป๋าเงิน");
        if (wallet.balance < amount) throw new Error("ยอดเงินในกระเป๋าไม่เพียงพอ");

        // อายัดเงิน bidder ใหม่
        await db.$transaction([
            db.wallet.update({
                where: { userId: bidderId },
                data: { balance: { decrement: amount } },
            }),
            db.walletTransaction.create({
                data: {
                    type: "BID_HOLD",
                    amount,
                    balanceAfter: wallet.balance - amount,
                    status: "APPROVED",
                    note: `อายัดเงินประมูล auction: ${auctionId}`,
                    walletId: wallet.id,
                },
            }),
        ]);

        // คืนเงิน top bidder คนก่อน (ถ้าไม่ใช่คนเดียวกัน)
        const prevTopBid = await db.bid.findFirst({
            where: { auctionId },
            orderBy: { amount: "desc" },
        });

        if (prevTopBid && prevTopBid.bidderId !== bidderId) {
            const prevWallet = await db.wallet.findUnique({ where: { userId: prevTopBid.bidderId } });
            if (prevWallet) {
                await db.$transaction([
                    db.wallet.update({
                        where: { userId: prevTopBid.bidderId },
                        data: { balance: { increment: prevTopBid.amount } },
                    }),
                    db.walletTransaction.create({
                        data: {
                            type: "BID_REFUND",
                            amount: prevTopBid.amount,
                            balanceAfter: prevWallet.balance + prevTopBid.amount,
                            status: "APPROVED",
                            note: `คืนเงินถูกแซงราคา auction: ${auctionId}`,
                            walletId: prevWallet.id,
                        },
                    }),
                ]);
            }
        }

        // *** Soft Close — ถ้าบิดในช่วง 5 นาทีสุดท้าย ต่อเวลาออก 5 นาที ***
        let newEndTime = auction.endTime;
        const timeLeft = auction.endTime.getTime() - now.getTime();
        if (timeLeft <= SOFT_CLOSE_WINDOW_MS) {
            newEndTime = new Date(auction.endTime.getTime() + SOFT_CLOSE_EXTEND_MS);
        }

        // บันทึก bid + อัปเดตราคา (+ endTime ถ้า soft close)
        const [bid] = await db.$transaction([
            db.bid.create({
                data: { auctionId, bidderId, amount, isAutoBid, maxAmount },
            }),
            db.auction.update({
                where: { id: auctionId },
                data: { currentPrice: amount, endTime: newEndTime },
            }),
        ]);

        // ดึง bidder info สำหรับ broadcast
        const bidder = await db.user.findUnique({
            where: { id: bidderId },
            select: { id: true, username: true },
        });

        // Broadcast NEW_BID
        wsManager.broadcast(auctionId, {
            event: "NEW_BID",
            bid: {
                id: bid.id,
                amount: bid.amount,
                isAutoBid: bid.isAutoBid,
                maxAmount: bid.maxAmount,
                auctionId: bid.auctionId,
                bidderId: bid.bidderId,
                createdAt: bid.createdAt.toISOString(),
                bidder,
            },
            currentPrice: amount,
            endTime: newEndTime.toISOString(), // ส่ง endTime ใหม่ไปด้วยกรณี soft close
        });

        // แจ้ง OUTBID ให้คนที่ถูกแซง (WS + DB notification)
        if (prevTopBid && prevTopBid.bidderId !== bidderId) {
            wsManager.notifyUser(auctionId, prevTopBid.bidderId, {
                event: "OUTBID",
                auctionId,
                newPrice: amount,
            });
            // บันทึก notification ลง DB
            db.notification.create({
                data: {
                    userId: prevTopBid.bidderId,
                    message: `คุณถูกแซงราคาในการประมูล! ราคาใหม่: ฿${amount.toLocaleString("th-TH")}`,
                    type: "OUTBID",
                },
            }).catch(() => {});
        }

        return bid;
    }

    // ─── Auto-bid trigger ────────────────────────────────────────────────────
    private static async _triggerAutoBid(auctionId: string, currentBidderId: string): Promise<void> {
        for (let round = 0; round < AUTO_BID_MAX_ROUNDS; round++) {
            const auction = await db.auction.findUnique({ where: { id: auctionId } });
            if (!auction || auction.status !== "ACTIVE") break;
            if (new Date() >= auction.endTime) break;

            const nextRequired = auction.currentPrice + auction.minBidStep;

            // หา auto-bidder ที่ไม่ใช่คนที่เพิ่ง bid และยังบิดได้
            const autoBid = await db.bid.findFirst({
                where: {
                    auctionId,
                    isAutoBid: true,
                    bidderId: { not: currentBidderId },
                    maxAmount: { gte: nextRequired },
                },
                orderBy: { maxAmount: "desc" }, // เอา max ที่สูงสุดก่อน
            });

            if (!autoBid || !autoBid.maxAmount) break;

            // บิดในนาม auto-bidder ที่ minimum amount ที่จำเป็น
            const autoBidAmount = Math.min(autoBid.maxAmount, nextRequired);

            try {
                await bidService._executeBid(
                    auctionId,
                    autoBid.bidderId,
                    autoBidAmount,
                    true,
                    autoBid.maxAmount,
                );
                // คนที่เพิ่ง auto-bid กลายเป็น current bidder รอบต่อไป
                currentBidderId = autoBid.bidderId;
            } catch {
                break; // wallet ไม่พอ หรือ error อื่น → หยุด
            }
        }
    }

    // ─── Public API ──────────────────────────────────────────────────────────
    static async placeBid(auctionId: string, bidderId: string, body: placeBidType) {
        // ตรวจสอบ KYC ก่อนอนุญาตให้ประมูล
        const bidder = await db.user.findUnique({ where: { id: bidderId }, select: { kycStatus: true } });
        if (!bidder || bidder.kycStatus !== "APPROVED") {
            throw new Error("ต้องผ่านการยืนยันตัวตน (KYC) ก่อนประมูล กรุณาติดต่อแอดมิน");
        }

        const bid = await bidService._executeBid(
            auctionId,
            bidderId,
            body.amount,
            body.isAutoBid ?? false,
            body.maxAmount ?? null,
        );

        // trigger auto-bid ของคนอื่นที่ตั้งไว้ (ไม่ block response)
        bidService._triggerAutoBid(auctionId, bidderId).catch(() => {});

        return bid;
    }
}

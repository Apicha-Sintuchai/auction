import { db } from "../../../db";

export abstract class reportService {

    // รายงานรายได้จาก commission (groupBy เดือน)
    static async revenueReport() {
        const orders = await db.order.findMany({
            where: { status: { in: ["CONFIRMED", "SHIPPED", "DELIVERED"] } },
            select: { commissionFee: true, totalAmount: true, createdAt: true },
            orderBy: { createdAt: "desc" },
        });

        // Group by YYYY-MM
        const byMonth: Record<string, { month: string; revenue: number; orders: number }> = {};
        for (const o of orders) {
            const key = o.createdAt.toISOString().slice(0, 7);
            if (!byMonth[key]) byMonth[key] = { month: key, revenue: 0, orders: 0 };
            byMonth[key].revenue += o.commissionFee;
            byMonth[key].orders += 1;
        }

        return Object.values(byMonth).sort((a, b) => b.month.localeCompare(a.month));
    }

    // สินค้าประมูลยอดนิยมแยกตาม category
    static async popularCategoriesReport() {
        const auctions = await db.auction.findMany({
            include: { product: { include: { category: true } } },
        });

        const byCategory: Record<string, { categoryName: string; totalAuctions: number; totalBids: number }> = {};

        for (const a of auctions) {
            const catName = a.product?.category?.name ?? "ไม่ระบุ";
            if (!byCategory[catName]) byCategory[catName] = { categoryName: catName, totalAuctions: 0, totalBids: 0 };
            byCategory[catName].totalAuctions += 1;
        }

        // นับ bids ต่อ category
        const bids = await db.bid.groupBy({
            by: ["auctionId"],
            _count: { id: true },
        });

        const auctionCatMap: Record<string, string> = {};
        for (const a of auctions) {
            auctionCatMap[a.id] = a.product?.category?.name ?? "ไม่ระบุ";
        }

        for (const b of bids) {
            const catName = auctionCatMap[b.auctionId] ?? "ไม่ระบุ";
            if (byCategory[catName]) byCategory[catName].totalBids += b._count.id;
        }

        return Object.values(byCategory).sort((a, b) => b.totalAuctions - a.totalAuctions);
    }

    // รายงานปัญหาการขนส่ง (orders ที่มี claims + tickets)
    static async shippingIssuesReport() {
        const ordersWithClaims = await db.order.findMany({
            where: { claims: { some: {} } },
            include: {
                claims: true,
                auction: { include: { product: { select: { productName: true } } } },
                carrier: { select: { name: true } },
            },
            orderBy: { createdAt: "desc" },
        });

        return ordersWithClaims.map((o) => ({
            orderId: o.id,
            status: o.status,
            productName: o.auction?.product?.productName ?? "-",
            carrier: o.carrier?.name ?? "-",
            claimsCount: o.claims.length,
            claimStatuses: o.claims.map((c) => c.status),
            createdAt: o.createdAt.toISOString(),
        }));
    }

    // รายงานยอดเงินฝาก/ถอน (groupBy วัน)
    static async depositSummaryReport() {
        const txs = await db.walletTransaction.findMany({
            where: {
                type: { in: ["DEPOSIT", "WITHDRAWAL"] },
                status: "APPROVED",
            },
            select: { type: true, amount: true, createdAt: true },
            orderBy: { createdAt: "desc" },
        });

        const byDay: Record<string, { date: string; deposits: number; withdrawals: number; depositCount: number; withdrawalCount: number }> = {};
        for (const tx of txs) {
            const key = tx.createdAt.toISOString().slice(0, 10);
            if (!byDay[key]) byDay[key] = { date: key, deposits: 0, withdrawals: 0, depositCount: 0, withdrawalCount: 0 };
            if (tx.type === "DEPOSIT") { byDay[key].deposits += tx.amount; byDay[key].depositCount += 1; }
            if (tx.type === "WITHDRAWAL") { byDay[key].withdrawals += tx.amount; byDay[key].withdrawalCount += 1; }
        }

        return Object.values(byDay).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 30);
    }
}

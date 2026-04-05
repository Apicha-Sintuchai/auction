import { db } from "./db";
import { wsManager } from "./module/bid/bid.ws";

async function tick() {
    const now = new Date();

    // ── 1. เริ่ม auction ที่ถึงเวลาแล้ว ─────────────────────────────────────
    const toStart = await db.auction.findMany({
        where: { status: "PENDING", startTime: { lte: now } },
        select: { id: true },
    });

    for (const { id } of toStart) {
        await db.auction.update({ where: { id }, data: { status: "ACTIVE" } });
        wsManager.broadcast(id, { event: "AUCTION_STARTED", auctionId: id });
    }

    // ── 2. จบ auction ที่เลยเวลาแล้ว ────────────────────────────────────────
    const toEnd = await db.auction.findMany({
        where: { status: "ACTIVE", endTime: { lte: now } },
        include: {
            bids: { orderBy: { amount: "desc" }, take: 1 },
        },
    });

    for (const auction of toEnd) {
        await db.auction.update({ where: { id: auction.id }, data: { status: "ENDED" } });

        const winner = auction.bids[0] ?? null;

        wsManager.broadcast(auction.id, {
            event: "AUCTION_ENDED",
            auctionId: auction.id,
            winnerId: winner?.bidderId ?? null,
            finalPrice: auction.currentPrice,
        });

        if (winner) {
            // แจ้ง winner ผ่าน WebSocket
            wsManager.notifyUser(auction.id, winner.bidderId, {
                event: "YOU_WON",
                auctionId: auction.id,
                finalPrice: auction.currentPrice,
            });

            // ── สร้าง Order อัตโนมัติ ──────────────────────────────────────
            try {
                // ดึง commission rate ปัจจุบัน
                const commissionRate = await db.commissionRate.findFirst({
                    where: { isActive: true },
                    orderBy: { effectiveFrom: "desc" },
                });
                const pct = commissionRate?.percentage ?? 0;
                const productPrice = auction.currentPrice;
                const commissionFee = Math.round(productPrice * (pct / 100));

                // สร้าง Order (shippingFee = 0 จนกว่า user จะเลือก carrier)
                await db.order.create({
                    data: {
                        auctionId: auction.id,
                        buyerId: winner.bidderId,
                        productPrice,
                        commissionFee,
                        shippingFee: 0,
                        totalAmount: productPrice + commissionFee,
                        status: "PENDING",
                    },
                });

                // แจ้ง notification ใน DB
                await db.notification.create({
                    data: {
                        userId: winner.bidderId,
                        message: `🎉 คุณชนะการประมูล! ราคาสุดท้าย ฿${productPrice.toLocaleString("th-TH")} — กรุณากรอกที่อยู่จัดส่งใน "Orders"`,
                        type: "AUCTION_WIN",
                    },
                });
            } catch (err) {
                // Order อาจมีอยู่แล้ว (unique auctionId) ไม่ต้อง crash
                console.error("[Scheduler] create order error:", err);
            }
        }
    }
}

export function startScheduler() {
    tick().catch(console.error);
    setInterval(() => tick().catch(console.error), 30_000);
    console.log("[Scheduler] started — checking auctions every 30s");
}

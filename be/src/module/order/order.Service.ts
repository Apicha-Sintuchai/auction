import { db } from "../../db";
import { setAddressType, updateOrderStatusType, setTrackingType, openClaimType, updateClaimStatusType } from "./order.Model";

const orderInclude = {
    auction: { include: { product: { include: { images: true } } } },
    shippingAddress: true,
    carrier: true,
    claims: true,
    buyer: { select: { id: true, username: true, email: true } },
};

export abstract class orderService {

    static async getMyOrders(userId: string) {
        return db.order.findMany({
            where: { buyerId: userId },
            include: orderInclude,
            orderBy: { createdAt: "desc" },
        });
    }

    static async getOrderById(userId: string, orderId: string) {
        const order = await db.order.findUnique({
            where: { id: orderId },
            include: orderInclude,
        });
        if (!order) throw new Error("ไม่พบคำสั่งซื้อ");
        if (order.buyerId !== userId) throw new Error("ไม่มีสิทธิ์เข้าถึง");
        return order;
    }

    static async setShippingAddress(userId: string, orderId: string, body: setAddressType) {
        const order = await db.order.findUnique({ where: { id: orderId } });
        if (!order) throw new Error("ไม่พบคำสั่งซื้อ");
        if (order.buyerId !== userId) throw new Error("ไม่มีสิทธิ์");
        if (order.status !== "PENDING") throw new Error("ไม่สามารถแก้ไขที่อยู่ได้");

        const address = await db.address.findUnique({ where: { id: body.addressId } });
        if (!address || address.userId !== userId) throw new Error("ไม่พบที่อยู่");

        const carrier = await db.shippingCarrier.findUnique({ where: { id: body.carrierId } });
        if (!carrier) throw new Error("ไม่พบบริษัทขนส่ง");

        // คำนวณค่าส่งตามน้ำหนักสินค้า
        const product = await db.productAuction.findFirst({
            where: { auctions: { some: { id: order.auctionId } } },
        });

        const rate = await db.shippingRate.findFirst({
            where: {
                carrierId: body.carrierId,
                minWeightKg: { lte: product?.weightKg ?? 1 },
                maxWeightKg: { gte: product?.weightKg ?? 1 },
            },
        });

        const shippingFee = rate?.price ?? 0;
        const totalAmount = order.productPrice + order.commissionFee + shippingFee;

        return db.order.update({
            where: { id: orderId },
            data: {
                shippingAddressId: body.addressId,
                carrierId: body.carrierId,
                shippingFee,
                totalAmount,
            },
            include: orderInclude,
        });
    }

    // ─── Admin ────────────────────────────────────────────

    static async getAllOrders() {
        return db.order.findMany({
            include: orderInclude,
            orderBy: { createdAt: "desc" },
        });
    }

    static async updateStatus(orderId: string, body: updateOrderStatusType) {
        const order = await db.order.findUnique({ where: { id: orderId } });
        if (!order) throw new Error("ไม่พบคำสั่งซื้อ");
        return db.order.update({ where: { id: orderId }, data: { status: body.status } });
    }

    static async setTracking(orderId: string, body: setTrackingType) {
        const order = await db.order.findUnique({ where: { id: orderId } });
        if (!order) throw new Error("ไม่พบคำสั่งซื้อ");

        const updated = await db.order.update({
            where: { id: orderId },
            data: { trackingNumber: body.trackingNumber, trackingUrl: body.trackingUrl, status: "SHIPPED" },
        });

        // แจ้ง user ว่าสินค้าถูกจัดส่งแล้ว พร้อมเลข tracking
        db.notification.create({
            data: {
                userId: order.buyerId,
                message: `📦 สินค้าถูกจัดส่งแล้ว! เลข Tracking: ${body.trackingNumber}${body.trackingUrl ? ` — ติดตามได้ที่: ${body.trackingUrl}` : ""}`,
                type: "ORDER_SHIPPED",
            },
        }).catch(() => {});

        return updated;
    }

    // ─── Claim ────────────────────────────────────────────

    static async openClaim(userId: string, orderId: string, body: openClaimType) {
        const order = await db.order.findUnique({ where: { id: orderId } });
        if (!order) throw new Error("ไม่พบคำสั่งซื้อ");
        if (order.buyerId !== userId) throw new Error("ไม่มีสิทธิ์");
        if (order.status !== "DELIVERED") throw new Error("สามารถเคลมได้เฉพาะสินค้าที่ได้รับแล้ว");

        return db.claim.create({ data: { orderId, description: body.description, evidenceUrl: body.evidenceUrl } });
    }

    static async getClaimsByOrder(userId: string, orderId: string) {
        const order = await db.order.findUnique({ where: { id: orderId } });
        if (!order) throw new Error("ไม่พบคำสั่งซื้อ");
        if (order.buyerId !== userId) throw new Error("ไม่มีสิทธิ์");
        return db.claim.findMany({ where: { orderId }, orderBy: { createdAt: "desc" } });
    }

    static async updateClaimStatus(claimId: string, body: updateClaimStatusType) {
        const claim = await db.claim.findUnique({ where: { id: claimId } });
        if (!claim) throw new Error("ไม่พบ claim");
        return db.claim.update({ where: { id: claimId }, data: { status: body.status } });
    }
}

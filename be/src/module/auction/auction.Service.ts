import { db } from "../../db";
import { createAuctionType } from "./auction.Model";

export abstract class auctionService {

    static async getAllAuctions() {
        return db.auction.findMany({
            include: {
                product: { include: { images: true, category: true } },
                seller: { select: { id: true, username: true } },
                bids: { orderBy: { createdAt: "desc" }, take: 1 },
            },
            orderBy: { createdAt: "desc" },
        });
    }

    static async getAuctionById(id: string) {
        const auction = await db.auction.findUnique({
            where: { id },
            include: {
                product: { include: { images: true, category: true } },
                seller: { select: { id: true, username: true } },
                bids: { orderBy: { amount: "desc" }, take: 10 },
            },
        });

        if (!auction) throw new Error("ไม่พบการประมูล");

        return auction;
    }

    static async createAuction(sellerId: string, body: createAuctionType) {
        // ตรวจสอบ KYC ก่อนอนุญาตให้ลงสินค้าประมูล
        const seller = await db.user.findUnique({ where: { id: sellerId }, select: { kycStatus: true } });
        if (!seller || seller.kycStatus !== "APPROVED") {
            throw new Error("ต้องผ่านการยืนยันตัวตน (KYC) ก่อนลงสินค้าประมูล กรุณาติดต่อแอดมิน");
        }

        const product = await db.productAuction.findUnique({ where: { id: body.productId } });
        if (!product) throw new Error("ไม่พบสินค้า");
        if (product.submissionStatus !== "APPROVED") {
            throw new Error("สินค้านี้ยังไม่ได้รับการอนุมัติจากแอดมิน ไม่สามารถลงประมูลได้");
        }
        if (product.sellerId !== sellerId) {
            throw new Error("ไม่มีสิทธิ์ลงประมูลสินค้านี้");
        }

        return db.auction.create({
            data: {
                productId: body.productId,
                sellerId,
                startPrice: body.startPrice,
                currentPrice: body.startPrice,
                minBidStep: body.minBidStep,
                startTime: new Date(body.startTime),
                endTime: new Date(body.endTime),
                status: "PENDING",

        
            },
        });
    }

    static async updateAuctionStatus(id: string, status: "PENDING" | "ACTIVE" | "ENDED" | "CANCELLED") {
        const auction = await db.auction.findUnique({ where: { id } });
        if (!auction) throw new Error("ไม่พบการประมูล");

        return db.auction.update({
            where: { id },
            data: { status },
        });
    }
}

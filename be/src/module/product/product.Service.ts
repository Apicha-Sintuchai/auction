import { db } from "../../db";
import { createProductType, updateProductType, submitProductType, reviewSubmissionType } from "./product.Model";

export abstract class productService {

    static async getAllProduct() {
        const result = await db.productAuction.findMany({
            include: {
                images: true,
                category: true,
            },
        });
        return result;
    }

    static async getMyProducts(userId: string) {
        return db.productAuction.findMany({
            where: { sellerId: userId },
            include: { images: true, category: true },
            orderBy: { id: "desc" },
        });
    }

    static async getProductById(id: string) {
        const result = await db.productAuction.findUnique({
            where: { id },
            include: {
                images: true,
                category: true,
            },
        });

        if (!result) throw new Error("ไม่พบสินค้า");

        return result;
    }

    static async createProduct(userId: string, body: createProductType) {
        // ต้องมี role SELLER เท่านั้นถึงจะลงสินค้าได้
        const user = await db.user.findUnique({ where: { id: userId }, select: { role: true } });
        if (!user || user.role !== "SELLER") {
            throw new Error("ต้องมีสิทธิ์ SELLER เท่านั้นถึงจะลงสินค้าประมูลได้ กรุณาติดต่อแอดมิน");
        }

        const result = await db.productAuction.create({
            data: {
                productName: body.productName,
                description: body.description,
                condition: body.condition,
                weightKg: body.weightKg,
                categoryId: body.categoryId,
                sellerId: userId,
                submissionStatus: "DRAFT",
            },
            include: {
                images: true,
                category: true,
            },
        });

        return result;
    }

    static async submitProduct(userId: string, productId: string, body: submitProductType) {
        const product = await db.productAuction.findUnique({ where: { id: productId } });
        if (!product) throw new Error("ไม่พบสินค้า");
        if (product.sellerId !== userId) throw new Error("ไม่มีสิทธิ์จัดการสินค้านี้");
        if (product.submissionStatus !== "DRAFT" && product.submissionStatus !== "REJECTED") {
            throw new Error("สินค้านี้ส่งรีวิวไปแล้วหรือได้รับการอนุมัติแล้ว");
        }

        return db.productAuction.update({
            where: { id: productId },
            data: {
                submissionStatus: "PENDING_REVIEW",
                trackingNumber: body.trackingNumber,
                submissionNote: body.submissionNote,
                adminNote: null,
            },
            include: { images: true, category: true },
        });
    }

    static async updateProduct(id: string, body: updateProductType) {
        const result = await db.productAuction.update({
            where: { id },
            data: body,
            include: {
                images: true,
                category: true,
            },
        });

        return result;
    }

    static async deleteProduct(id: string) {
        await db.productAuction.delete({
            where: { id },
        });

        return "ลบสินค้าสำเร็จ";
    }

    // ─── Admin ───────────────────────────────────────────

    static async getAllSubmissions() {
        return db.productAuction.findMany({
            where: {
                sellerId: { not: null },
            },
            include: {
                images: true,
                category: true,
                seller: { select: { id: true, username: true, email: true } },
            },
            orderBy: { id: "desc" },
        });
    }

    static async reviewSubmission(productId: string, body: reviewSubmissionType) {
        const product = await db.productAuction.findUnique({ where: { id: productId } });
        if (!product) throw new Error("ไม่พบสินค้า");
        if (product.submissionStatus !== "PENDING_REVIEW") {
            throw new Error("สินค้านี้ไม่ได้รอการตรวจสอบ");
        }

        return db.productAuction.update({
            where: { id: productId },
            data: {
                submissionStatus: body.approve ? "APPROVED" : "REJECTED",
                adminNote: body.adminNote,
            },
            include: { images: true, category: true, seller: { select: { id: true, username: true } } },
        });
    }
}

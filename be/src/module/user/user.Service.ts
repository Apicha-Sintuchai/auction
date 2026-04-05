import { db } from "../../db";
import { updateProfileType, submitKycType, addressType, updateRoleType } from "./user.Model";

export abstract class userService {

    static async getProfile(userId: string) {
        const user = await db.user.findUnique({
            where: { id: userId },
            select: {
                id: true, username: true, email: true,
                phonenumber: true, role: true,
                kycStatus: true, createdAt: true, updatedAt: true,
            },
        });
        if (!user) throw new Error("ไม่พบผู้ใช้");
        return user;
    }

    static async updateProfile(userId: string, body: updateProfileType) {
        return db.user.update({
            where: { id: userId },
            data: body,
            select: {
                id: true, username: true, email: true,
                phonenumber: true, role: true,
                kycStatus: true, createdAt: true, updatedAt: true,
            },
        });
    }

    static async submitKyc(userId: string, body: submitKycType) {
        const user = await db.user.findUnique({ where: { id: userId } });
        if (!user) throw new Error("ไม่พบผู้ใช้");
        if (user.kycStatus === "APPROVED") throw new Error("KYC ได้รับการอนุมัติแล้ว");

        return db.user.update({
            where: { id: userId },
            data: { nationalId: body.nationalId, kycImageUrl: body.kycImageUrl, kycStatus: "PENDING" },
            select: { id: true, kycStatus: true },
        });
    }

    // ─── Admin ───────────────────────────────────────────

    static async getAllUsers() {
        return db.user.findMany({
            select: {
                id: true, username: true, email: true,
                phonenumber: true, role: true,
                kycStatus: true, createdAt: true,
            },
            orderBy: { createdAt: "desc" },
        });
    }

    static async approveKyc(userId: string, approve: boolean) {
        const user = await db.user.findUnique({ where: { id: userId } });
        if (!user) throw new Error("ไม่พบผู้ใช้");
        if (user.kycStatus !== "PENDING") throw new Error("ไม่มี KYC รอการอนุมัติ");

        return db.user.update({
            where: { id: userId },
            data: { kycStatus: approve ? "APPROVED" : "REJECTED" },
            select: { id: true, kycStatus: true },
        });
    }

    static async updateUserRole(userId: string, body: updateRoleType) {
        const user = await db.user.findUnique({ where: { id: userId } });
        if (!user) throw new Error("ไม่พบผู้ใช้");

        return db.user.update({
            where: { id: userId },
            data: { role: body.role },
            select: { id: true, username: true, role: true },
        });
    }

    // ─── Address ─────────────────────────────────────────

    static async getAddresses(userId: string) {
        return db.address.findMany({ where: { userId }, orderBy: { createdAt: "desc" } });
    }

    static async addAddress(userId: string, body: addressType) {
        return db.address.create({ data: { ...body, userId } });
    }

    static async updateAddress(userId: string, addressId: string, body: Partial<addressType>) {
        const addr = await db.address.findUnique({ where: { id: addressId } });
        if (!addr || addr.userId !== userId) throw new Error("ไม่พบที่อยู่");
        return db.address.update({ where: { id: addressId }, data: body });
    }

    static async deleteAddress(userId: string, addressId: string) {
        const addr = await db.address.findUnique({ where: { id: addressId } });
        if (!addr || addr.userId !== userId) throw new Error("ไม่พบที่อยู่");
        await db.address.delete({ where: { id: addressId } });
        return "ลบที่อยู่สำเร็จ";
    }
}

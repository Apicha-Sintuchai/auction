import { db } from "../../db";

export abstract class notificationService {

    static async getAll(userId: string) {
        return db.notification.findMany({
            where: { userId },
            orderBy: { createdAt: "desc" },
        });
    }

    static async markAsRead(userId: string, notificationId: string) {
        const notif = await db.notification.findUnique({ where: { id: notificationId } });
        if (!notif) throw new Error("ไม่พบการแจ้งเตือน");
        if (notif.userId !== userId) throw new Error("ไม่มีสิทธิ์");
        return db.notification.update({ where: { id: notificationId }, data: { isRead: true } });
    }

    static async markAllAsRead(userId: string) {
        await db.notification.updateMany({ where: { userId, isRead: false }, data: { isRead: true } });
        return "อ่านทั้งหมดแล้ว";
    }
}

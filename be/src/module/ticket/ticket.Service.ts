import { db } from "../../db";
import { openTicketType, updateTicketStatusType } from "./ticket.Model";

export abstract class ticketService {

    static async getMyTickets(userId: string) {
        return db.ticket.findMany({
            where: { userId },
            include: { order: { select: { id: true, status: true } } },
            orderBy: { createdAt: "desc" },
        });
    }

    static async openTicket(userId: string, body: openTicketType) {
        if (body.orderId) {
            const order = await db.order.findUnique({ where: { id: body.orderId } });
            if (!order || order.buyerId !== userId) throw new Error("ไม่พบคำสั่งซื้อ");
        }
        return db.ticket.create({
            data: { userId, subject: body.subject, message: body.message, orderId: body.orderId },
        });
    }

    // ─── Admin ────────────────────────────────────────────

    static async getAllTickets() {
        return db.ticket.findMany({
            include: {
                user: { select: { id: true, username: true } },
                order: { select: { id: true, status: true } },
            },
            orderBy: { createdAt: "desc" },
        });
    }

    static async updateStatus(ticketId: string, body: updateTicketStatusType) {
        const ticket = await db.ticket.findUnique({ where: { id: ticketId } });
        if (!ticket) throw new Error("ไม่พบ ticket");
        return db.ticket.update({ where: { id: ticketId }, data: { status: body.status } });
    }
}

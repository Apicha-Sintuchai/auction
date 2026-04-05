import z from "zod";

export const openTicketModel = z.object({
    subject: z.string().min(3),
    message: z.string().min(10),
    orderId: z.string().optional(),
});

export const updateTicketStatusModel = z.object({
    status: z.enum(["OPEN", "IN_PROGRESS", "CLOSED"]),
});

export type openTicketType = z.infer<typeof openTicketModel>;
export type updateTicketStatusType = z.infer<typeof updateTicketStatusModel>;

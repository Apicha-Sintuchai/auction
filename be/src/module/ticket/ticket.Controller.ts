import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi";
import { ticketService } from "./ticket.Service";
import { openTicketModel, updateTicketStatusModel } from "./ticket.Model";
import { authMiddleware, Variables } from "../auth/authController";
import { errorSchema } from "../../../libs/messageanderror";

const idParam = z.object({ id: z.string() });

const ticketSchema = z.object({
    id: z.string(), subject: z.string(), message: z.string(),
    status: z.string(), orderId: z.string().nullable(),
    userId: z.string(), createdAt: z.string(), updatedAt: z.string(),
});

const getMyTicketsRoute = createRoute({
    method: "get", path: "/", tags: ["Ticket"], summary: "Get my tickets",
    responses: {
        200: { description: "Tickets", content: { "application/json": { schema: z.array(z.any()) } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

const openTicketRoute = createRoute({
    method: "post", path: "/", tags: ["Ticket"], summary: "Open a support ticket",
    request: { body: { content: { "application/json": { schema: openTicketModel } }, required: true } },
    responses: {
        201: { description: "Ticket created", content: { "application/json": { schema: ticketSchema } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

const getAllTicketsRoute = createRoute({
    method: "get", path: "/admin", tags: ["Ticket"], summary: "Get all tickets (Admin)",
    responses: {
        200: { description: "All tickets", content: { "application/json": { schema: z.array(z.any()) } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

const updateTicketStatusRoute = createRoute({
    method: "patch", path: "/admin/:id/status", tags: ["Ticket"], summary: "Update ticket status (Admin)",
    request: {
        params: idParam,
        body: { content: { "application/json": { schema: updateTicketStatusModel } }, required: true },
    },
    responses: {
        200: { description: "Updated", content: { "application/json": { schema: ticketSchema } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

export const TicketController = new OpenAPIHono<{ Variables: Variables }>();
TicketController.use("/*", authMiddleware);

TicketController.openapi(getMyTicketsRoute, async (c) => {
    const user = c.get("user");
    return c.json(await ticketService.getMyTickets(user.id), 200);
});

TicketController.openapi(openTicketRoute, async (c) => {
    const user = c.get("user");
    const body = c.req.valid("json");
    return c.json(await ticketService.openTicket(user.id, body), 201);
});

TicketController.openapi(getAllTicketsRoute, async (c) => {
    return c.json(await ticketService.getAllTickets(), 200);
});

TicketController.openapi(updateTicketStatusRoute, async (c) => {
    const { id } = c.req.valid("param");
    const body = c.req.valid("json");
    return c.json(await ticketService.updateStatus(id, body), 200);
});

import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi";
import { notificationService } from "./notification.Service";
import { authMiddleware, Variables } from "../auth/authController";
import { errorSchema, messageSchema } from "../../../libs/messageanderror";

const idParam = z.object({ id: z.string() });

const notificationSchema = z.object({
    id: z.string(), message: z.string(), type: z.string(),
    isRead: z.boolean(), userId: z.string(), createdAt: z.string(),
});

const getAllRoute = createRoute({
    method: "get", path: "/", tags: ["Notification"], summary: "Get my notifications",
    responses: {
        200: { description: "Notifications", content: { "application/json": { schema: z.array(notificationSchema) } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

const markReadRoute = createRoute({
    method: "patch", path: "/:id/read", tags: ["Notification"], summary: "Mark notification as read",
    request: { params: idParam },
    responses: {
        200: { description: "Updated", content: { "application/json": { schema: notificationSchema } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

const markAllReadRoute = createRoute({
    method: "patch", path: "/read-all", tags: ["Notification"], summary: "Mark all as read",
    responses: {
        200: { description: "Done", content: { "application/json": { schema: messageSchema } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

export const NotificationController = new OpenAPIHono<{ Variables: Variables }>();
NotificationController.use("/*", authMiddleware);

NotificationController.openapi(getAllRoute, async (c) => {
    const user = c.get("user");
    return c.json(await notificationService.getAll(user.id), 200);
});

NotificationController.openapi(markReadRoute, async (c) => {
    const user = c.get("user");
    const { id } = c.req.valid("param");
    return c.json(await notificationService.markAsRead(user.id, id), 200);
});

NotificationController.openapi(markAllReadRoute, async (c) => {
    const user = c.get("user");
    const message = await notificationService.markAllAsRead(user.id);
    return c.json({ message }, 200);
});

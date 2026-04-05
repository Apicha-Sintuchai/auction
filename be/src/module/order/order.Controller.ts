import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi";
import { orderService } from "./order.Service";
import { setAddressModel, updateOrderStatusModel, setTrackingModel, openClaimModel, updateClaimStatusModel } from "./order.Model";
import { authMiddleware, Variables } from "../auth/authController";
import { errorSchema } from "../../../libs/messageanderror";

const idParam = z.object({ id: z.string() });

const orderSchema = z.object({
    id: z.string(), status: z.string(),
    productPrice: z.number(), commissionFee: z.number(),
    shippingFee: z.number(), totalAmount: z.number(),
    trackingNumber: z.string().nullable(), trackingUrl: z.string().nullable(),
    auctionId: z.string(), buyerId: z.string(),
    createdAt: z.string(), updatedAt: z.string(),
});

const claimSchema = z.object({
    id: z.string(), description: z.string(),
    evidenceUrl: z.string().nullable(), status: z.string(),
    orderId: z.string(), createdAt: z.string(),
});

// ─── Route definitions ──────────────────────────────────────

const getOrdersRoute = createRoute({
    method: "get", path: "/", tags: ["Order"], summary: "Get my orders",
    responses: {
        200: { description: "Orders", content: { "application/json": { schema: z.array(z.any()) } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

// *** Admin routes defined BEFORE /:id to avoid route shadowing ***
const getAllOrdersAdminRoute = createRoute({
    method: "get", path: "/admin", tags: ["Order"], summary: "Get all orders (Admin)",
    responses: {
        200: { description: "All orders", content: { "application/json": { schema: z.array(z.any()) } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

const updateStatusRoute = createRoute({
    method: "patch", path: "/admin/:id/status", tags: ["Order"], summary: "Update order status (Admin)",
    request: {
        params: idParam,
        body: { content: { "application/json": { schema: updateOrderStatusModel } }, required: true },
    },
    responses: {
        200: { description: "Updated", content: { "application/json": { schema: orderSchema } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

const setTrackingRoute = createRoute({
    method: "patch", path: "/admin/:id/tracking", tags: ["Order"], summary: "Set tracking number (Admin)",
    request: {
        params: idParam,
        body: { content: { "application/json": { schema: setTrackingModel } }, required: true },
    },
    responses: {
        200: { description: "Updated", content: { "application/json": { schema: orderSchema } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

const updateClaimStatusRoute = createRoute({
    method: "patch", path: "/admin/claims/:id/status", tags: ["Claim"], summary: "Approve/Reject claim (Admin)",
    request: {
        params: idParam,
        body: { content: { "application/json": { schema: updateClaimStatusModel } }, required: true },
    },
    responses: {
        200: { description: "Updated", content: { "application/json": { schema: claimSchema } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

// *** User routes with :id AFTER admin routes ***
const getOrderByIdRoute = createRoute({
    method: "get", path: "/:id", tags: ["Order"], summary: "Get order by ID",
    request: { params: idParam },
    responses: {
        200: { description: "Order", content: { "application/json": { schema: z.any() } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

const setAddressRoute = createRoute({
    method: "patch", path: "/:id/address", tags: ["Order"], summary: "Set shipping address & carrier",
    request: {
        params: idParam,
        body: { content: { "application/json": { schema: setAddressModel } }, required: true },
    },
    responses: {
        200: { description: "Updated", content: { "application/json": { schema: z.any() } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

const openClaimRoute = createRoute({
    method: "post", path: "/:id/claims", tags: ["Claim"], summary: "Open a claim for order",
    request: {
        params: idParam,
        body: { content: { "application/json": { schema: openClaimModel } }, required: true },
    },
    responses: {
        201: { description: "Claim opened", content: { "application/json": { schema: claimSchema } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

const getClaimsRoute = createRoute({
    method: "get", path: "/:id/claims", tags: ["Claim"], summary: "Get claims for order",
    request: { params: idParam },
    responses: {
        200: { description: "Claims", content: { "application/json": { schema: z.array(claimSchema) } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

// ─── Controller ────────────────────────────────────────────

export const OrderController = new OpenAPIHono<{ Variables: Variables }>();
OrderController.use("/*", authMiddleware);

// Admin routes first (must be before /:id)
OrderController.openapi(getAllOrdersAdminRoute, async (c) => {
    return c.json(await orderService.getAllOrders(), 200);
});

OrderController.openapi(updateStatusRoute, async (c) => {
    const { id } = c.req.valid("param");
    const body = c.req.valid("json");
    return c.json(await orderService.updateStatus(id, body), 200);
});

OrderController.openapi(setTrackingRoute, async (c) => {
    const { id } = c.req.valid("param");
    const body = c.req.valid("json");
    return c.json(await orderService.setTracking(id, body), 200);
});

OrderController.openapi(updateClaimStatusRoute, async (c) => {
    const { id } = c.req.valid("param");
    const body = c.req.valid("json");
    return c.json(await orderService.updateClaimStatus(id, body), 200);
});

// User routes
OrderController.openapi(getOrdersRoute, async (c) => {
    const user = c.get("user");
    return c.json(await orderService.getMyOrders(user.id), 200);
});

OrderController.openapi(getOrderByIdRoute, async (c) => {
    const user = c.get("user");
    const { id } = c.req.valid("param");
    return c.json(await orderService.getOrderById(user.id, id), 200);
});

OrderController.openapi(setAddressRoute, async (c) => {
    const user = c.get("user");
    const { id } = c.req.valid("param");
    const body = c.req.valid("json");
    return c.json(await orderService.setShippingAddress(user.id, id, body), 200);
});

OrderController.openapi(openClaimRoute, async (c) => {
    const user = c.get("user");
    const { id } = c.req.valid("param");
    const body = c.req.valid("json");
    return c.json(await orderService.openClaim(user.id, id, body), 201);
});

OrderController.openapi(getClaimsRoute, async (c) => {
    const user = c.get("user");
    const { id } = c.req.valid("param");
    return c.json(await orderService.getClaimsByOrder(user.id, id), 200);
});

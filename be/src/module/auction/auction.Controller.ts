import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi";
import { auctionService } from "./auction.Service";
import { createAuctionModel } from "./auction.Model";
import { authMiddleware, Variables } from "../auth/authController";
import { messageSchema, errorSchema } from "../../../libs/messageanderror";

const auctionSchema = z.object({
    id: z.string(),
    startPrice: z.number(),
    currentPrice: z.number(),
    minBidStep: z.number(),
    startTime: z.string(),
    endTime: z.string(),
    status: z.string(),
    productId: z.string(),
    sellerId: z.string(),
});

const idParam = z.object({ id: z.string() });

// GET /auctions
const getAllRoute = createRoute({
    method: "get",
    path: "/",
    tags: ["Auction"],
    summary: "Get all auctions",
    responses: {
        200: { description: "List of auctions", content: { "application/json": { schema: z.array(z.any()) } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

// GET /auctions/:id
const getByIdRoute = createRoute({
    method: "get",
    path: "/:id",
    tags: ["Auction"],
    summary: "Get auction by ID",
    request: { params: idParam },
    responses: {
        200: { description: "Auction detail", content: { "application/json": { schema: z.any() } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

// POST /auctions
const createRoute_ = createRoute({
    method: "post",
    path: "/",
    tags: ["Auction"],
    summary: "Create auction (Seller)",
    request: {
        body: { content: { "application/json": { schema: createAuctionModel } }, required: true },
    },
    responses: {
        201: { description: "Auction created", content: { "application/json": { schema: auctionSchema } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

// PATCH /auctions/admin/:id/status
const updateStatusRoute = createRoute({
    method: "patch",
    path: "/admin/:id/status",
    tags: ["Auction"],
    summary: "Update auction status (Admin)",
    request: {
        params: idParam,
        body: {
            content: {
                "application/json": {
                    schema: z.object({
                        status: z.enum(["PENDING", "ACTIVE", "ENDED", "CANCELLED"]),
                    }),
                },
            },
            required: true,
        },
    },
    responses: {
        200: { description: "Status updated", content: { "application/json": { schema: auctionSchema } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

export const AuctionController = new OpenAPIHono<{ Variables: Variables }>();

AuctionController.use("/*", authMiddleware);

AuctionController.openapi(getAllRoute, async (c) => {
    const result = await auctionService.getAllAuctions();
    return c.json(result, 200);
});

AuctionController.openapi(getByIdRoute, async (c) => {
    const { id } = c.req.valid("param");
    const result = await auctionService.getAuctionById(id);
    return c.json(result, 200);
});

AuctionController.openapi(createRoute_, async (c) => {
    const user = c.get("user");
    const body = c.req.valid("json");
    const result = await auctionService.createAuction(user.id, body);
    return c.json(result, 201);
});

AuctionController.openapi(updateStatusRoute, async (c) => {
    const { id } = c.req.valid("param");
    const { status } = c.req.valid("json");
    const result = await auctionService.updateAuctionStatus(id, status);
    return c.json(result, 200);
});

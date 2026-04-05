import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi";
import { bidService } from "./bid.Service";
import { placeBidModel } from "./bid.Model";
import { authMiddleware, Variables } from "../auth/authController";
import { errorSchema } from "../../../libs/messageanderror";

const bidSchema = z.object({
    id: z.string(),
    amount: z.number(),
    isAutoBid: z.boolean(),
    maxAmount: z.number().nullable(),
    auctionId: z.string(),
    bidderId: z.string(),
    createdAt: z.string(),
});

const auctionIdParam = z.object({ auctionId: z.string() });

// GET /bids/auctions/:auctionId
const getBidsByAuctionRoute = createRoute({
    method: "get",
    path: "/auctions/:auctionId",
    tags: ["Bid"],
    summary: "Get bids by auction",
    request: { params: auctionIdParam },
    responses: {
        200: { description: "List of bids", content: { "application/json": { schema: z.array(z.any()) } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

// GET /bids/me
const getMyBidsRoute = createRoute({
    method: "get",
    path: "/me",
    tags: ["Bid"],
    summary: "Get my bid history",
    responses: {
        200: { description: "My bids", content: { "application/json": { schema: z.array(z.any()) } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

// POST /bids/auctions/:auctionId
const placeBidRoute = createRoute({
    method: "post",
    path: "/auctions/:auctionId",
    tags: ["Bid"],
    summary: "Place a bid",
    request: {
        params: auctionIdParam,
        body: { content: { "application/json": { schema: placeBidModel } }, required: true },
    },
    responses: {
        201: { description: "Bid placed", content: { "application/json": { schema: bidSchema } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

export const BidController = new OpenAPIHono<{ Variables: Variables }>();

BidController.use("/*", authMiddleware);

BidController.openapi(getBidsByAuctionRoute, async (c) => {
    const { auctionId } = c.req.valid("param");
    const result = await bidService.getBidsByAuction(auctionId);
    return c.json(result, 200);
});

BidController.openapi(getMyBidsRoute, async (c) => {
    const user = c.get("user");
    const result = await bidService.getMyBids(user.id);
    return c.json(result, 200);
});

BidController.openapi(placeBidRoute, async (c) => {
    const user = c.get("user");
    const { auctionId } = c.req.valid("param");
    const body = c.req.valid("json");
    const result = await bidService.placeBid(auctionId, user.id, body);
    return c.json(result, 201);
});

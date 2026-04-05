import z from "zod";

export const createAuctionModel = z.object({
    productId: z.string().uuid().openapi({ example: "uuid-product-id" }),
    startPrice: z.number().int().positive().openapi({ example: 1000 }),
    minBidStep: z.number().int().positive().default(100).openapi({ example: 100 }),
    startTime: z.string().datetime().openapi({ example: "2026-03-13T10:00:00.000Z" }),
    endTime: z.string().datetime().openapi({ example: "2026-03-14T10:00:00.000Z" }),
});

export type createAuctionType = z.infer<typeof createAuctionModel>;

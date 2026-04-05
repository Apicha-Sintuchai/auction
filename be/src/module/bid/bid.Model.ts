import z from "zod";

export const placeBidModel = z.object({
    amount: z.number().int().positive().openapi({ example: 1500 }),
    isAutoBid: z.boolean().default(false).openapi({ example: false }),
    maxAmount: z.number().int().positive().optional().openapi({ example: 3000 }),
});

export type placeBidType = z.infer<typeof placeBidModel>;

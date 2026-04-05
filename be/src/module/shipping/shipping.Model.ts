import z from "zod";

export const addCarrierModel = z.object({
    name: z.string().min(1),
    logoUrl: z.string().url().optional(),
});

export const addRateModel = z.object({
    carrierId: z.string(),
    minWeightKg: z.number().positive(),
    maxWeightKg: z.number().positive(),
    price: z.number().int().positive(),
});

export type addCarrierType = z.infer<typeof addCarrierModel>;
export type addRateType = z.infer<typeof addRateModel>;

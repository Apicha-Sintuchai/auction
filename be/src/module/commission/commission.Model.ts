import z from "zod";

export const setCommissionModel = z.object({
    percentage: z.number().min(0).max(100),
});

export type setCommissionType = z.infer<typeof setCommissionModel>;

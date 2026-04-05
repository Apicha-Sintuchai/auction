import z from "zod";

export const createCatagoryModel = z.object({
    name: z.string().nonempty().openapi({ example: "kuykuykuy"})
})

export type createCatagoryType = z.infer<typeof createCatagoryModel>; 
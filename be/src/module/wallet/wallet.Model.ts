import z from "zod";

export const depositModel = z.object({
    amount: z.number().positive().openapi({ example: 500 }),
    slipUrl: z.string().url().openapi({ example: "https://cdn.example.com/slip.jpg" }),
});

export const withdrawModel = z.object({
    amount: z.number().positive().openapi({ example: 200 }),
});

export type depositType = z.infer<typeof depositModel>;
export type withdrawType = z.infer<typeof withdrawModel>;

import z from "zod";

export const createProductModel = z.object({
    productName: z.string().nonempty().openapi({ example: "iPhone 15 Pro" }),
    description: z.string().optional().openapi({ example: "สภาพดีมาก" }),
    condition: z.string().optional().openapi({ example: "มือ2" }),
    weightKg: z.number().positive().openapi({ example: 0.2 }),
    categoryId: z.string().uuid().openapi({ example: "uuid-category-id" }),
});

export const updateProductModel = z.object({
    productName: z.string().nonempty().optional().openapi({ example: "iPhone 15 Pro" }),
    description: z.string().optional(),
    condition: z.string().optional(),
    weightKg: z.number().positive().optional(),
    categoryId: z.string().uuid().optional(),
});

export const submitProductModel = z.object({
    trackingNumber: z.string().nonempty().openapi({ example: "TH1234567890" }),
    submissionNote: z.string().optional().openapi({ example: "ส่งพัสดุ Kerry แล้ว" }),
});

export const reviewSubmissionModel = z.object({
    approve: z.boolean().openapi({ example: true }),
    adminNote: z.string().optional().openapi({ example: "ได้รับสินค้าแล้ว อนุมัติ" }),
});

export type createProductType = z.infer<typeof createProductModel>;
export type updateProductType = z.infer<typeof updateProductModel>;
export type submitProductType = z.infer<typeof submitProductModel>;
export type reviewSubmissionType = z.infer<typeof reviewSubmissionModel>;

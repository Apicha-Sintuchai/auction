import z from "zod";

export const setAddressModel = z.object({
    addressId: z.string(),
    carrierId: z.string(),
});

export const updateOrderStatusModel = z.object({
    status: z.enum(["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"]),
});

export const setTrackingModel = z.object({
    trackingNumber: z.string(),
    trackingUrl: z.string().url().optional(),
});

export const openClaimModel = z.object({
    description: z.string().min(10),
    evidenceUrl: z.string().url().optional(),
});

export const updateClaimStatusModel = z.object({
    status: z.enum(["APPROVED", "REJECTED"]),
});

export type setAddressType = z.infer<typeof setAddressModel>;
export type updateOrderStatusType = z.infer<typeof updateOrderStatusModel>;
export type setTrackingType = z.infer<typeof setTrackingModel>;
export type openClaimType = z.infer<typeof openClaimModel>;
export type updateClaimStatusType = z.infer<typeof updateClaimStatusModel>;

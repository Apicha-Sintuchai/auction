import z from "zod";

export const updateProfileModel = z.object({
    username: z.string().min(3).optional(),
    email: z.string().email().optional(),
    phonenumber: z.string().optional(),
});

export const submitKycModel = z.object({
    nationalId: z.string().length(13),
    kycImageUrl: z.string().url(),
});

export const addressModel = z.object({
    houseNumber: z.string(),
    village: z.string().optional(),
    alley: z.string().optional(),
    road: z.string().optional(),
    subDistrict: z.string(),
    district: z.string(),
    province: z.string(),
    postalCode: z.string(),
    country: z.string().default("Thailand"),
    latitude: z.number().optional(),
    longitude: z.number().optional(),
});

export const approveKycModel = z.object({
    approve: z.boolean(),
});

export const updateRoleModel = z.object({
    role: z.enum(["BUYER", "SELLER", "ADMIN"]),
});

export type updateProfileType = z.infer<typeof updateProfileModel>;
export type submitKycType = z.infer<typeof submitKycModel>;
export type addressType = z.infer<typeof addressModel>;
export type approveKycType = z.infer<typeof approveKycModel>;
export type updateRoleType = z.infer<typeof updateRoleModel>;

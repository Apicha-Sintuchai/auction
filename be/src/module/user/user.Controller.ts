import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi";
import { userService } from "./user.Service";
import { updateProfileModel, submitKycModel, addressModel, approveKycModel, updateRoleModel } from "./user.Model";
import { authMiddleware, Variables } from "../auth/authController";
import { errorSchema, messageSchema } from "../../../libs/messageanderror";

const userSchema = z.object({
    id: z.string(), username: z.string(), email: z.string(),
    phonenumber: z.string(), role: z.string(), kycStatus: z.string(),
    createdAt: z.string(), updatedAt: z.string(),
});

const addressSchema = z.object({
    id: z.string(), houseNumber: z.string(), village: z.string().nullable(),
    alley: z.string().nullable(), road: z.string().nullable(),
    subDistrict: z.string(), district: z.string(), province: z.string(),
    postalCode: z.string(), country: z.string(),
    latitude: z.number().nullable(), longitude: z.number().nullable(),
    userId: z.string(), createdAt: z.string(), updatedAt: z.string(),
});

const idParam = z.object({ id: z.string() });

// ─── Profile ───────────────────────────────────────────────

const getMeRoute = createRoute({
    method: "get", path: "/me", tags: ["User"], summary: "Get my profile",
    responses: {
        200: { description: "Profile", content: { "application/json": { schema: userSchema } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

const updateMeRoute = createRoute({
    method: "patch", path: "/me", tags: ["User"], summary: "Update my profile",
    request: { body: { content: { "application/json": { schema: updateProfileModel } }, required: true } },
    responses: {
        200: { description: "Updated", content: { "application/json": { schema: userSchema } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

const submitKycRoute = createRoute({
    method: "post", path: "/me/kyc", tags: ["User"], summary: "Submit KYC documents",
    request: { body: { content: { "application/json": { schema: submitKycModel } }, required: true } },
    responses: {
        200: { description: "KYC submitted", content: { "application/json": { schema: z.object({ id: z.string(), kycStatus: z.string() }) } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

// ─── Address ───────────────────────────────────────────────

const getAddressesRoute = createRoute({
    method: "get", path: "/me/addresses", tags: ["Address"], summary: "Get my addresses",
    responses: {
        200: { description: "Addresses", content: { "application/json": { schema: z.array(addressSchema) } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

const addAddressRoute = createRoute({
    method: "post", path: "/me/addresses", tags: ["Address"], summary: "Add address",
    request: { body: { content: { "application/json": { schema: addressModel } }, required: true } },
    responses: {
        201: { description: "Address created", content: { "application/json": { schema: addressSchema } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

const updateAddressRoute = createRoute({
    method: "patch", path: "/me/addresses/:id", tags: ["Address"], summary: "Update address",
    request: {
        params: idParam,
        body: { content: { "application/json": { schema: addressModel.partial() } }, required: true },
    },
    responses: {
        200: { description: "Updated", content: { "application/json": { schema: addressSchema } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

const deleteAddressRoute = createRoute({
    method: "delete", path: "/me/addresses/:id", tags: ["Address"], summary: "Delete address",
    request: { params: idParam },
    responses: {
        200: { description: "Deleted", content: { "application/json": { schema: messageSchema } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

// ─── Admin ─────────────────────────────────────────────────

const getAllUsersRoute = createRoute({
    method: "get", path: "/admin", tags: ["User"], summary: "Get all users (Admin)",
    responses: {
        200: { description: "Users", content: { "application/json": { schema: z.array(z.any()) } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

const approveKycRoute = createRoute({
    method: "patch", path: "/admin/:id/kyc", tags: ["User"], summary: "Approve/Reject KYC (Admin)",
    request: {
        params: idParam,
        body: { content: { "application/json": { schema: approveKycModel } }, required: true },
    },
    responses: {
        200: { description: "KYC updated", content: { "application/json": { schema: z.object({ id: z.string(), kycStatus: z.string() }) } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

// ─── Controller ────────────────────────────────────────────

export const UserController = new OpenAPIHono<{ Variables: Variables }>();
UserController.use("/*", authMiddleware);

UserController.openapi(getMeRoute, async (c) => {
    const user = c.get("user");
    return c.json(await userService.getProfile(user.id), 200);
});

UserController.openapi(updateMeRoute, async (c) => {
    const user = c.get("user");
    const body = c.req.valid("json");
    return c.json(await userService.updateProfile(user.id, body), 200);
});

UserController.openapi(submitKycRoute, async (c) => {
    const user = c.get("user");
    const body = c.req.valid("json");
    return c.json(await userService.submitKyc(user.id, body), 200);
});

UserController.openapi(getAddressesRoute, async (c) => {
    const user = c.get("user");
    return c.json(await userService.getAddresses(user.id), 200);
});

UserController.openapi(addAddressRoute, async (c) => {
    const user = c.get("user");
    const body = c.req.valid("json");
    return c.json(await userService.addAddress(user.id, body), 201);
});

UserController.openapi(updateAddressRoute, async (c) => {
    const user = c.get("user");
    const { id } = c.req.valid("param");
    const body = c.req.valid("json");
    return c.json(await userService.updateAddress(user.id, id, body), 200);
});

UserController.openapi(deleteAddressRoute, async (c) => {
    const user = c.get("user");
    const { id } = c.req.valid("param");
    const message = await userService.deleteAddress(user.id, id);
    return c.json({ message }, 200);
});

UserController.openapi(getAllUsersRoute, async (c) => {
    return c.json(await userService.getAllUsers(), 200);
});

UserController.openapi(approveKycRoute, async (c) => {
    const { id } = c.req.valid("param");
    const { approve } = c.req.valid("json");
    return c.json(await userService.approveKyc(id, approve), 200);
});

// PATCH /users/admin/:id/role — Admin: update user role
UserController.patch("/admin/:id/role", async (c) => {
    const userId = c.req.param("id");
    const body = await c.req.json();
    const parsed = updateRoleModel.safeParse(body);
    if (!parsed.success) return c.json({ message: "role ไม่ถูกต้อง (BUYER, SELLER, ADMIN)" }, 400);
    const result = await userService.updateUserRole(userId, parsed.data);
    return c.json(result, 200);
});

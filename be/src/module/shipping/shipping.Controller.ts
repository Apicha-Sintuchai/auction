import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi";
import { shippingService } from "./shipping.Service";
import { addCarrierModel, addRateModel } from "./shipping.Model";
import { authMiddleware, Variables } from "../auth/authController";
import { errorSchema } from "../../../libs/messageanderror";

const carrierSchema = z.object({
    id: z.string(), name: z.string(), logoUrl: z.string().nullable(),
});

const rateSchema = z.object({
    id: z.string(), minWeightKg: z.number(), maxWeightKg: z.number(),
    price: z.number(), carrierId: z.string(),
});

const getCarriersRoute = createRoute({
    method: "get", path: "/carriers", tags: ["Shipping"], summary: "Get all carriers",
    responses: {
        200: { description: "Carriers", content: { "application/json": { schema: z.array(carrierSchema) } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

const getRatesRoute = createRoute({
    method: "get", path: "/carriers/:id/rates", tags: ["Shipping"], summary: "Get rates by carrier",
    request: { params: z.object({ id: z.string() }) },
    responses: {
        200: { description: "Rates", content: { "application/json": { schema: z.array(rateSchema) } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

const addCarrierRoute = createRoute({
    method: "post", path: "/admin/carriers", tags: ["Shipping"], summary: "Add carrier (Admin)",
    request: { body: { content: { "application/json": { schema: addCarrierModel } }, required: true } },
    responses: {
        201: { description: "Created", content: { "application/json": { schema: carrierSchema } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

const addRateRoute = createRoute({
    method: "post", path: "/admin/rates", tags: ["Shipping"], summary: "Add shipping rate (Admin)",
    request: { body: { content: { "application/json": { schema: addRateModel } }, required: true } },
    responses: {
        201: { description: "Created", content: { "application/json": { schema: rateSchema } } },
        500: { description: "Error", content: { "application/json": { schema: errorSchema } } },
    },
});

export const ShippingController = new OpenAPIHono<{ Variables: Variables }>();
ShippingController.use("/*", authMiddleware);

ShippingController.openapi(getCarriersRoute, async (c) => {
    return c.json(await shippingService.getCarriers(), 200);
});

ShippingController.openapi(getRatesRoute, async (c) => {
    const { id } = c.req.valid("param");
    return c.json(await shippingService.getRatesByCarrier(id), 200);
});

ShippingController.openapi(addCarrierRoute, async (c) => {
    const body = c.req.valid("json");
    return c.json(await shippingService.addCarrier(body), 201);
});

ShippingController.openapi(addRateRoute, async (c) => {
    const body = c.req.valid("json");
    return c.json(await shippingService.addRate(body), 201);
});

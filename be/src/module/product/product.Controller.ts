import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi";
import { createProductModel, updateProductModel, submitProductModel, reviewSubmissionModel } from "./product.Model";
import { productService } from "./product.Service";
import { authMiddleware, Variables } from "../auth/authController";
import { messageSchema, errorSchema } from "../../../libs/messageanderror";
import { minioClient, BUCKET, MINIO_PUBLIC_URL } from "../../libs/minio";
import { db } from "../../db";

const productResponseSchema = z.object({
    id: z.string(),
    productName: z.string(),
    description: z.string().nullable(),
    condition: z.string().nullable(),
    weightKg: z.number(),
    categoryId: z.string(),
    sellerId: z.string().nullable(),
    submissionStatus: z.string(),
    submissionNote: z.string().nullable(),
    trackingNumber: z.string().nullable(),
    adminNote: z.string().nullable(),
    category: z.any(),
    images: z.array(z.any()),
});

const idParamSchema = z.object({ id: z.uuid() });

// GET /products
const getAllProductsRoute = createRoute({
    method: "get",
    path: "/",
    tags: ["Product"],
    summary: "Get all products",
    responses: {
        200: {
            description: "List of products",
            content: { "application/json": { schema: z.array(productResponseSchema) } },
        },
        500: {
            description: "Internal server error",
            content: { "application/json": { schema: errorSchema } },
        },
    },
});

// POST /products
const createProductRoute = createRoute({
    method: "post",
    path: "/",
    tags: ["Product"],
    summary: "Create a product (Seller only)",
    request: {
        body: {
            content: { "application/json": { schema: createProductModel } },
            required: true,
        },
    },
    responses: {
        201: {
            description: "Product created",
            content: { "application/json": { schema: productResponseSchema } },
        },
        500: {
            description: "Internal server error",
            content: { "application/json": { schema: errorSchema } },
        },
    },
});

// GET /products/:id
const getProductByIdRoute = createRoute({
    method: "get",
    path: "/:id",
    tags: ["Product"],
    summary: "Get product by ID",
    request: { params: idParamSchema },
    responses: {
        200: {
            description: "Product detail",
            content: { "application/json": { schema: productResponseSchema } },
        },
        500: {
            description: "Not found or server error",
            content: { "application/json": { schema: errorSchema } },
        },
    },
});

// PATCH /products/:id
const updateProductRoute = createRoute({
    method: "patch",
    path: "/:id",
    tags: ["Product"],
    summary: "Update a product (Seller)",
    request: {
        params: idParamSchema,
        body: {
            content: { "application/json": { schema: updateProductModel } },
            required: true,
        },
    },
    responses: {
        200: {
            description: "Product updated",
            content: { "application/json": { schema: productResponseSchema } },
        },
        500: {
            description: "Internal server error",
            content: { "application/json": { schema: errorSchema } },
        },
    },
});

// DELETE /products/:id
const deleteProductRoute = createRoute({
    method: "delete",
    path: "/:id",
    tags: ["Product"],
    summary: "Delete a product (Seller)",
    request: { params: idParamSchema },
    responses: {
        200: {
            description: "Product deleted",
            content: { "application/json": { schema: messageSchema } },
        },
        500: {
            description: "Internal server error",
            content: { "application/json": { schema: errorSchema } },
        },
    },
});

export const ProductController = new OpenAPIHono<{ Variables: Variables }>();

ProductController.use("/*", authMiddleware);

// ── Exact/specific routes first (before parameterized /:id) ──

ProductController.openapi(getAllProductsRoute, async (c) => {
    const result = await productService.getAllProduct();
    return c.json(result, 200);
});

ProductController.openapi(createProductRoute, async (c) => {
    const user = c.get("user");
    const body = c.req.valid("json");
    const result = await productService.createProduct(user.id, body);
    return c.json(result, 201);
});

// GET /products/my — must be before /:id
ProductController.get("/my", async (c) => {
    const user = c.get("user");
    const result = await productService.getMyProducts(user.id);
    return c.json(result, 200);
});

// GET /products/admin/submissions — must be before /:id
ProductController.get("/admin/submissions", async (c) => {
    const result = await productService.getAllSubmissions();
    return c.json(result, 200);
});

// PATCH /products/admin/:id/review
ProductController.patch("/admin/:id/review", async (c) => {
    const productId = c.req.param("id");
    const body = await c.req.json();
    const parsed = reviewSubmissionModel.safeParse(body);
    if (!parsed.success) return c.json({ message: "ข้อมูลไม่ถูกต้อง" }, 400);
    const result = await productService.reviewSubmission(productId, parsed.data);
    return c.json(result, 200);
});

// ── Parameterized routes ──

ProductController.openapi(getProductByIdRoute, async (c) => {
    const { id } = c.req.valid("param");
    const result = await productService.getProductById(id);
    return c.json(result, 200);
});

ProductController.openapi(updateProductRoute, async (c) => {
    const { id } = c.req.valid("param");
    const body = c.req.valid("json");
    const result = await productService.updateProduct(id, body);
    return c.json(result, 200);
});

ProductController.openapi(deleteProductRoute, async (c) => {
    const { id } = c.req.valid("param");
    const message = await productService.deleteProduct(id);
    return c.json({ message }, 200);
});

// POST /products/:id/submit — submit product for admin review
ProductController.post("/:id/submit", async (c) => {
    const user = c.get("user");
    const productId = c.req.param("id");
    const body = await c.req.json();
    const parsed = submitProductModel.safeParse(body);
    if (!parsed.success) return c.json({ message: "ข้อมูลไม่ถูกต้อง" }, 400);
    const result = await productService.submitProduct(user.id, productId, parsed.data);
    return c.json(result, 200);
});

// POST /products/:id/images — upload image to MinIO
ProductController.post("/:id/images", async (c) => {
    const productId = c.req.param("id");

    const body = await c.req.parseBody();
    const file = body["file"];

    if (!file || typeof file === "string") {
        return c.json({ message: "No file uploaded" }, 400);
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowedTypes.includes(file.type)) {
        return c.json({ message: "Only JPEG, PNG, WEBP, GIF are allowed" }, 400);
    }

    const ext = file.name.split(".").pop() ?? "jpg";
    const objectName = `products/${productId}/${Date.now()}.${ext}`;

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    await minioClient.putObject(BUCKET, objectName, buffer, buffer.length, {
        "Content-Type": file.type,
    });

    const imageUrl = `${MINIO_PUBLIC_URL}/${BUCKET}/${objectName}`;

    const image = await db.cdnProduct.create({
        data: { imageUrl, productId },
    });

    return c.json(image, 201);
});

// DELETE /products/:id/images/:imageId — delete image
ProductController.delete("/:id/images/:imageId", async (c) => {
    const imageId = c.req.param("imageId");

    const image = await db.cdnProduct.findUnique({ where: { id: imageId } });
    if (!image) return c.json({ message: "Image not found" }, 404);

    const objectName = image.imageUrl.replace(`${MINIO_PUBLIC_URL}/${BUCKET}/`, "");
    try {
        await minioClient.removeObject(BUCKET, objectName);
    } catch { /* ignore if already gone */ }

    await db.cdnProduct.delete({ where: { id: imageId } });
    return c.json({ message: "Image deleted" }, 200);
});

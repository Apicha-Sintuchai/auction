import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi";
import { createCatagoryModel } from "./catagory.Model";
import { catagoryService } from "./catagory.Service";
import { authMiddleware, Variables } from "../../auth/authController";
import { errorSchema, messageSchema } from "../../../../libs/messageanderror";



const categoryResponseSchema = z.object({
    id: z.string(),
    name: z.string(),
});



// GET /categories
const getCategoriesRoute = createRoute({
    method: "get",
    path: "/",
    tags: ["Category"],
    summary: "Get all categories",
    responses: {
        200: {
            description: "List of categories",
            content: {
                "application/json": {
                    schema: z.array(categoryResponseSchema.extend({
                        products: z.array(z.any()),
                    })),
                },
            },
        },
        500: {
            description: "Internal server error",
            content: { "application/json": { schema: errorSchema } },
        },
    },
});

// POST /categories
const createCategoryRoute = createRoute({
    method: "post",
    path: "/",
    tags: ["Category"],
    summary: "Create a new category (Admin)",
    request: {
        body: {
            content: { "application/json": { schema: createCatagoryModel } },
            required: true,
        },
    },
    responses: {
        201: {
            description: "Category created",
            content: { "application/json": { schema: messageSchema } },
        },
        500: {
            description: "Internal server error",
            content: { "application/json": { schema: errorSchema } },
        },
    },
});

// PATCH /categories/:id
const editCategoryRoute = createRoute({
    method: "patch",
    path: "/:id",
    tags: ["Category"],
    summary: "Edit a category (Admin)",
    request: {
        params: z.object({ id: z.string() }),
        body: {
            content: { "application/json": { schema: createCatagoryModel } },
            required: true,
        },
    },
    responses: {
        200: {
            description: "Category updated",
            content: { "application/json": { schema: messageSchema } },
        },
        500: {
            description: "Internal server error",
            content: { "application/json": { schema: errorSchema } },
        },
    },
});

// DELETE /categories/:id
const deleteCategoryRoute = createRoute({
    method: "delete",
    path: "/:id",
    tags: ["Category"],
    summary: "Delete a category (Admin)",
    request: {
        params: z.object({ id: z.string() }),
    },
    responses: {
        200: {
            description: "Category deleted",
            content: { "application/json": { schema: messageSchema } },
        },
        500: {
            description: "Internal server error",
            content: { "application/json": { schema: errorSchema } },
        },
    },
});

export const CategoryController = new OpenAPIHono<{ Variables: Variables }>();

// GET ไม่ต้อง login — ทุกคนดู category ได้
CategoryController.openapi(getCategoriesRoute, async (c) => {
    const result = await catagoryService.getCatagory();
    return c.json(result, 200);
});

// POST, PATCH, DELETE ต้อง login (admin)
CategoryController.use("/:id", authMiddleware);
CategoryController.use("/", authMiddleware);

CategoryController.openapi(createCategoryRoute, async (c) => {
    const body = c.req.valid("json");
    const message = await catagoryService.createCatagory(body);
    return c.json({ message }, 201);
});

CategoryController.openapi(editCategoryRoute, async (c) => {
    const { id } = c.req.valid("param");
    const body = c.req.valid("json");
    const message = await catagoryService.editCatagory(id, body);
    return c.json({ message }, 200);
});

CategoryController.openapi(deleteCategoryRoute, async (c) => {
    const { id } = c.req.valid("param");
    const message = await catagoryService.deleteCatagory(id);
    return c.json({ message }, 200);
});

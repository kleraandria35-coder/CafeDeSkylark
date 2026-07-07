import { Router, type IRouter } from "express";
import { eq, asc } from "drizzle-orm";
import { db, menuCategoriesTable, menuItemsTable } from "@workspace/db";
import {
  CreateMenuCategoryBody,
  UpdateMenuCategoryBody,
  UpdateMenuCategoryParams,
  DeleteMenuCategoryParams,
  CreateMenuItemBody,
  UpdateMenuItemBody,
  UpdateMenuItemParams,
  DeleteMenuItemParams,
} from "@workspace/api-zod";
import { adminAuthMiddleware } from "../middlewares/adminAuth";

const router: IRouter = Router();

// --- Categories ---

router.get("/menu-categories", async (_req, res): Promise<void> => {
  const categories = await db
    .select()
    .from(menuCategoriesTable)
    .orderBy(asc(menuCategoriesTable.sortOrder), asc(menuCategoriesTable.id));

  const items = await db
    .select()
    .from(menuItemsTable)
    .orderBy(asc(menuItemsTable.sortOrder), asc(menuItemsTable.id));

  const result = categories.map((cat) => ({
    ...cat,
    items: items
      .filter((item) => item.categoryId === cat.id)
      .map((item) => ({
        ...item,
        priceLkr: Number(item.priceLkr),
      })),
  }));

  res.json(result);
});

router.post(
  "/menu-categories",
  adminAuthMiddleware,
  async (req, res): Promise<void> => {
    const parsed = CreateMenuCategoryBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }

    const [category] = await db
      .insert(menuCategoriesTable)
      .values(parsed.data)
      .returning();

    res.status(201).json({ ...category, items: [] });
  },
);

router.patch(
  "/menu-categories/:id",
  adminAuthMiddleware,
  async (req, res): Promise<void> => {
    const params = UpdateMenuCategoryParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    const parsed = UpdateMenuCategoryBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }

    const [category] = await db
      .update(menuCategoriesTable)
      .set(parsed.data)
      .where(eq(menuCategoriesTable.id, params.data.id))
      .returning();

    if (!category) {
      res.status(404).json({ error: "Category not found" });
      return;
    }

    const items = await db
      .select()
      .from(menuItemsTable)
      .where(eq(menuItemsTable.categoryId, category.id))
      .orderBy(asc(menuItemsTable.sortOrder));

    res.json({
      ...category,
      items: items.map((i) => ({ ...i, priceLkr: Number(i.priceLkr) })),
    });
  },
);

router.delete(
  "/menu-categories/:id",
  adminAuthMiddleware,
  async (req, res): Promise<void> => {
    const params = DeleteMenuCategoryParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    await db
      .delete(menuCategoriesTable)
      .where(eq(menuCategoriesTable.id, params.data.id));

    res.sendStatus(204);
  },
);

// --- Items ---

router.get("/menu-items", async (_req, res): Promise<void> => {
  const items = await db
    .select()
    .from(menuItemsTable)
    .orderBy(asc(menuItemsTable.sortOrder), asc(menuItemsTable.id));

  res.json(items.map((i) => ({ ...i, priceLkr: Number(i.priceLkr) })));
});

router.post(
  "/menu-items",
  adminAuthMiddleware,
  async (req, res): Promise<void> => {
    const parsed = CreateMenuItemBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }

    const [item] = await db
      .insert(menuItemsTable)
      .values({ ...parsed.data, priceLkr: String(parsed.data.priceLkr) })
      .returning();

    res.status(201).json({ ...item, priceLkr: Number(item.priceLkr) });
  },
);

router.patch(
  "/menu-items/:id",
  adminAuthMiddleware,
  async (req, res): Promise<void> => {
    const params = UpdateMenuItemParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    const parsed = UpdateMenuItemBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }

    const updateData: Record<string, unknown> = { ...parsed.data };
    if (parsed.data.priceLkr !== undefined) {
      updateData.priceLkr = String(parsed.data.priceLkr);
    }

    const [item] = await db
      .update(menuItemsTable)
      .set(updateData)
      .where(eq(menuItemsTable.id, params.data.id))
      .returning();

    if (!item) {
      res.status(404).json({ error: "Item not found" });
      return;
    }

    res.json({ ...item, priceLkr: Number(item.priceLkr) });
  },
);

router.delete(
  "/menu-items/:id",
  adminAuthMiddleware,
  async (req, res): Promise<void> => {
    const params = DeleteMenuItemParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    await db
      .delete(menuItemsTable)
      .where(eq(menuItemsTable.id, params.data.id));

    res.sendStatus(204);
  },
);

export default router;

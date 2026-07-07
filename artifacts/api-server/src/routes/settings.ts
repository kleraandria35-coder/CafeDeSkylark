import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, siteSettingsTable } from "@workspace/db";
import { UpdateSiteSettingsBody } from "@workspace/api-zod";
import { adminAuthMiddleware } from "../middlewares/adminAuth";

const router: IRouter = Router();

const DEFAULT_SETTINGS = {
  tagline: "Where every sip tells a story",
  phone: "+94 77 000 0000",
  email: "hello@cafedeskylark.lk",
  address: "123 Galle Road, Colombo 03, Sri Lanka",
  openingHours: "Mon – Sun: 7:00 AM – 10:00 PM",
  facebookUrl: "https://facebook.com/cafedeskylark",
  instagramUrl: "https://instagram.com/cafedeskylark",
  twitterUrl: "",
  tiktokUrl: "",
  whatsappNumber: "+94770000000",
};

async function getOrCreateSettings() {
  const [existing] = await db
    .select()
    .from(siteSettingsTable)
    .where(eq(siteSettingsTable.id, 1))
    .limit(1);

  if (existing) return existing;

  const [created] = await db
    .insert(siteSettingsTable)
    .values({ id: 1, ...DEFAULT_SETTINGS })
    .returning();

  return created;
}

router.get("/site-settings", async (_req, res): Promise<void> => {
  const settings = await getOrCreateSettings();
  res.json(settings);
});

router.patch(
  "/site-settings",
  adminAuthMiddleware,
  async (req, res): Promise<void> => {
    const parsed = UpdateSiteSettingsBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }

    // Ensure the singleton row exists
    const settings = await getOrCreateSettings();

    const [updated] = await db
      .update(siteSettingsTable)
      .set(parsed.data)
      .where(eq(siteSettingsTable.id, settings.id))
      .returning();

    res.json(updated);
  },
);

export default router;

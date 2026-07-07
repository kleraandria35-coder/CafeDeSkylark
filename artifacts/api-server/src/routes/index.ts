import { Router, type IRouter } from "express";
import healthRouter from "./health";
import menuRouter from "./menu";
import settingsRouter from "./settings";

const router: IRouter = Router();

router.use(healthRouter);
router.use(menuRouter);
router.use(settingsRouter);

export default router;

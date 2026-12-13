import { Router, type IRouter } from "express";
import healthRouter from "./health";
import prestavaAdminRouter from "./prestava-admin";
import prestavaStorageRouter from "./prestava-storage";
import prestavaStorefrontRouter from "./prestava-storefront";

const router: IRouter = Router();

router.use(healthRouter);
router.use(prestavaStorefrontRouter);
router.use(prestavaAdminRouter);
router.use(prestavaStorageRouter);

export default router;

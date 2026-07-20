import { Router, type IRouter } from "express";
import healthRouter from "./health";
import dashboardRouter from "./dashboard";
import assetsRouter from "./assets";
import documentsRouter from "./documents";
import graphRouter from "./graph";
import chatRouter from "./chat";
import rcaRouter from "./rca";
import complianceRouter from "./compliance";
import tribalRouter from "./tribal";
import notificationsRouter from "./notifications";

const router: IRouter = Router();

router.use(healthRouter);
router.use(dashboardRouter);
router.use(assetsRouter);
router.use(documentsRouter);
router.use(graphRouter);
router.use(chatRouter);
router.use(rcaRouter);
router.use(complianceRouter);
router.use(tribalRouter);
router.use(notificationsRouter);

export default router;

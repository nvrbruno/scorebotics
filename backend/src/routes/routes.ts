import { Router } from "express";
import ChampionshipRoutes from "./championship.routes";
import EventRoutes from "./event.routes";
import CategoryRoutes from "./category.routes";
import adminRoutes from "./admin.routes";
import userRoutes from "./user.routes";
import responsibleRoutes from "./responsible.routes";


const router = Router();

router.use('/', ChampionshipRoutes);
router.use('/', EventRoutes);
router.use('/', CategoryRoutes);
router.use('/', adminRoutes);
router.use('/', userRoutes);
router.use('/', responsibleRoutes);

export default router;
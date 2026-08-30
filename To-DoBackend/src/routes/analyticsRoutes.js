import { Router } from "express";
import protect from "../middleware/auth.js";
import { dashboardStats, weeklyStats, monthlyStats } from "../controllers/analyticsController.js";

const router=Router();
router.use(protect);
router.get("/dashboard",dashboardStats);
router.get("/weekly",weeklyStats);
router.get("/monthly",monthlyStats);
export default router;

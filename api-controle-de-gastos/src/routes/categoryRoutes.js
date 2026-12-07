import { Router } from "express";
import { listCategories } from "../controllers/categoryController.js";
import { authenticateToken } from "../middlewares/auth.js";

const router = Router();

router.use(authenticateToken);
router.get("/", listCategories);

export default router;
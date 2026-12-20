import { Router } from "express";
import { UserController } from "../controllers/user.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { requireAdmin } from "../middlewares/authAdmin.middleware";

const userRoutes = Router();
const userController = new UserController();

// Public route — no auth required to log in
userRoutes.post("/user/login", userController.login);

// Protected routes — admin only
userRoutes.get("/users", authenticate, requireAdmin, userController.findAll);
userRoutes.get("/users/by-email/:email", authenticate, requireAdmin, userController.findByEmail);
userRoutes.get("/users/:id", authenticate, requireAdmin, userController.findById);
userRoutes.post("/users", authenticate, requireAdmin, userController.create);
userRoutes.patch("/users/:id", authenticate, requireAdmin, userController.update);
userRoutes.patch("/users/:id/password", authenticate, requireAdmin, userController.updatePassword);
userRoutes.delete("/users/:id", authenticate, requireAdmin, userController.delete);

export default userRoutes;
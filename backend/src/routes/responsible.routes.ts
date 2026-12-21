import { Router } from "express";
import { ResponsibleController } from "../controllers/responsible.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { requireAdmin } from "../middlewares/authAdmin.middleware";

const responsibleRoutes = Router();
const responsibleController = new ResponsibleController();

// Public route — no auth required to log in
responsibleRoutes.post('/responsible/login', responsibleController.login);

// Protected routes — admin only
responsibleRoutes.get('/responsibles', authenticate, requireAdmin, responsibleController.findAll);
responsibleRoutes.get('/responsibles/by-email/:email', authenticate, requireAdmin, responsibleController.findByEmail);
responsibleRoutes.get('/responsibles/:id', authenticate, requireAdmin, responsibleController.findById);
responsibleRoutes.post('/responsibles', authenticate, requireAdmin, responsibleController.create);
responsibleRoutes.patch('/responsibles/:id', authenticate, requireAdmin, responsibleController.update);
responsibleRoutes.patch('/responsibles/:id/password', authenticate, requireAdmin, responsibleController.updatePassword);
responsibleRoutes.delete('/responsibles/:id', authenticate, requireAdmin, responsibleController.delete);

export default responsibleRoutes;

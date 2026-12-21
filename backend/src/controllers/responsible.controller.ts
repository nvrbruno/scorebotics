import { Request, Response } from "express";
import {
  createResponsibleSchema,
  updateResponsiblePasswordSchema,
  updateResponsibleSchema,
  loginResponsibleSchema,
} from "../validators/responsible.validator";
import { ResponsibleService } from "../services/responsible.services";
import { ResponsibleResponseDTO } from "../dto/responsible.dto";
import { ResponsibleWithUser } from "../interfaces/responsibleRepository.interface";
import { decodeId } from "../utils/idCrypto";

const service = new ResponsibleService();

function toResponseDTO(responsible: ResponsibleWithUser): ResponsibleResponseDTO {
  return {
    id: responsible.id,
    name: responsible.name,
    email: responsible.user.email,
    phone: responsible.phoneEncrypted ? decodeId(responsible.phoneEncrypted) : null,
  };
}

export class ResponsibleController {
  async create(req: Request, res: Response) {
    try {
      const data = createResponsibleSchema.parse(req.body);
      const responsible = await service.create(data);
      res.status(201).json(toResponseDTO(responsible));
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
    }
  }

  async findAll(req: Request, res: Response) {
    try {
      const responsibles = await service.findAll();
      res.json(responsibles.map(toResponseDTO));
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
    }
  }

  async findById(req: Request, res: Response) {
    try {
      const responsible = await service.findById(req.params.id as string);
      res.json(toResponseDTO(responsible));
    } catch (error) {
      res.status(404).json({ message: (error as Error).message });
    }
  }

  async findByEmail(req: Request, res: Response) {
    try {
      const responsible = await service.findByEmail(req.params.email as string);
      res.json(toResponseDTO(responsible));
    } catch (error) {
      res.status(404).json({ message: (error as Error).message });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const data = updateResponsibleSchema.parse(req.body);
      const responsible = await service.update(req.params.id as string, data);
      res.json(toResponseDTO(responsible));
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
    }
  }

  async updatePassword(req: Request, res: Response) {
    try {
      const data = updateResponsiblePasswordSchema.parse(req.body);
      const responsible = await service.updatePassword(
        req.params.id as string,
        data.currentPassword,
        data.newPassword,
      );
      res.json(toResponseDTO(responsible));
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
    }
  }

  async login(req: Request, res: Response) {
    try {
      const data = loginResponsibleSchema.parse(req.body);
      const { token, responsible } = await service.login(data.email, data.password);
      res.json({ token, responsible: toResponseDTO(responsible) });
    } catch (error) {
      res.status(401).json({ message: "Invalid credentials." });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      await service.delete(req.params.id as string);
      res.status(204).send();
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
    }
  }
}

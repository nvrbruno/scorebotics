import { Request, Response } from "express";
import { User } from "@prisma/client";
import {
  createUserSchema,
  updateUserPasswordSchema,
  updateUserSchema,
  loginUserSchema,
} from "../validators/user.validator";
import { UserService } from "../services/user.services";
import { UserResponseDTO } from "../dto/user.dto";

const service = new UserService();

function toResponseDTO(user: User): UserResponseDTO {
  return {
    id: user.id,
    email: user.email,
    role: user.role,
    status: user.status,
    createdAt: user.createdAt,
  };
}

export class UserController {
  async create(req: Request, res: Response) {
    try {
      const data = createUserSchema.parse(req.body);
      const user = await service.create(data);
      res.status(201).json(toResponseDTO(user));
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
    }
  }

  async findAll(req: Request, res: Response) {
    try {
      const users = await service.findAll();
      res.json(users.map(toResponseDTO));
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
    }
  }

  async findById(req: Request, res: Response) {
    try {
      const user = await service.findById(req.params.id as string);
      res.json(toResponseDTO(user));
    } catch (error) {
      res.status(404).json({ message: (error as Error).message });
    }
  }

  async findByEmail(req: Request, res: Response) {
    try {
      const user = await service.findByEmail(req.params.email as string);
      res.json(toResponseDTO(user));
    } catch (error) {
      res.status(404).json({ message: (error as Error).message });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const data = updateUserSchema.parse(req.body);
      const user = await service.update(req.params.id as string, data);
      res.json(toResponseDTO(user));
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
    }
  }

async updatePassword(req: Request, res: Response) {
  try {
    const data = updateUserPasswordSchema.parse(req.body);
    const user = await service.updatePassword(
      req.params.id as string,
      data,
    );
    res.json(toResponseDTO(user));
  } catch (error) {
    res.status(400).json({ message: (error as Error).message });
  }
}

  async login(req: Request, res: Response) {
    try {
      const data = loginUserSchema.parse(req.body);
      const { token, user } = await service.login(data.email, data.password);
      res.json({ token, user: toResponseDTO(user) });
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
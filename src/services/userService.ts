import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { User } from "@prisma/client";

export class UserService {
  /**
   * Obtiene todos los usuarios
   */
  static async getUsers() {
    return prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        active: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });
  }

  /**
   * Crea un nuevo usuario
   */
  static async createUser(data: { name: string; email: string; role: string; password?: string }) {
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) {
      throw new Error("El correo electrónico ya está registrado");
    }

    const unencryptedPassword = data.password || "sgcce2024";
    const hashedPassword = await bcrypt.hash(unencryptedPassword, 10);

    return prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        role: data.role,
        password: hashedPassword,
      },
      select: { id: true, name: true, email: true, role: true, active: true, createdAt: true },
    });
  }

  /**
   * Actualiza un usuario
   */
  static async updateUser(id: string, data: Partial<User>) {
    // Si se envía contraseña, la ciframos
    if (data.password) {
      data.password = await bcrypt.hash(data.password, 10);
    }

    return prisma.user.update({
      where: { id },
      data,
      select: { id: true, name: true, email: true, role: true, active: true },
    });
  }

  /**
   * Desactiva / Activa un usuario (Soft Delete)
   */
  static async toggleUserStatus(id: string, active: boolean) {
    return prisma.user.update({
      where: { id },
      data: { active },
      select: { id: true, active: true },
    });
  }

  /**
   * Resetea la contraseña de un usuario a una temporal
   */
  static async resetPassword(id: string) {
    const tempPassword = `temp-${Math.random().toString(36).slice(-6)}`;
    const hashedPassword = await bcrypt.hash(tempPassword, 10);

    await prisma.user.update({
      where: { id },
      data: { password: hashedPassword },
    });

    return tempPassword;
  }
}

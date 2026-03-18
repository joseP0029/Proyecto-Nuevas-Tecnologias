import { prisma } from "@/lib/prisma";
import { Student } from "@prisma/client";

export class StudentService {
  /**
   * Obtiene todos los estudiantes, ordenados alfabéticamente
   */
  static async getStudents() {
    return prisma.student.findMany({
      orderBy: { fullname: "asc" },
    });
  }

  /**
   * Obtiene un estudiante con sus casos
   */
  static async getStudentById(id: string) {
    return prisma.student.findUnique({
      where: { id },
      include: {
        cases: {
          include: {
            case: {
              select: {
                id: true,
                caseNumber: true,
                description: true,
                date: true,
                status: true,
              },
            },
          },
        },
      },
    });
  }

  /**
   * Crea un nuevo estudiante
   */
  static async createStudent(data: { identification: string; fullname: string; grade: string }) {
    const existing = await prisma.student.findUnique({
      where: { identification: data.identification },
    });

    if (existing) {
      throw new Error(`La identificación ${data.identification} ya está registrada.`);
    }

    return prisma.student.create({
      data,
    });
  }

  /**
   * Actualiza un estudiante existente
   */
  static async updateStudent(id: string, data: Partial<Student>) {
    if (data.identification) {
      const existing = await prisma.student.findUnique({
        where: { identification: data.identification },
      });
      if (existing && existing.id !== id) {
        throw new Error(`La identificación ${data.identification} ya está en uso.`);
      }
    }

    return prisma.student.update({
      where: { id },
      data,
    });
  }

  /**
   * Desactiva un estudiante (Soft Delete) manteniendo el historial
   */
  static async deactivateStudent(id: string) {
    return prisma.student.update({
      where: { id },
      data: { active: false },
    });
  }

  /**
   * Importación masiva de estudiantes desde un array de datos
   */
  static async importStudents(students: { identification: string; fullname: string; grade: string }[]) {
    let successCount = 0;
    let errorCount = 0;
    const errors: string[] = [];

    for (const student of students) {
      try {
        await this.createStudent(student);
        successCount++;
      } catch (error: any) {
        errorCount++;
        errors.push(`Identificación ${student.identification}: ${error.message}`);
      }
    }

    return { successCount, errorCount, errors };
  }
}

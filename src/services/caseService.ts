import { prisma } from "@/lib/prisma";

export class CaseService {
  /**
   * Obtiene todos los casos
   */
  static async getCases(
    userRole: string,
    userId: string,
    filters?: { status?: string; studentId?: string }
  ) {
    const where: any = {};
    
    // Si no es un administrador, sólo puede ver los casos que creó el mismo.
    if (userRole !== "ADMIN") {
      where.creatorId = userId;
    }

    if (filters?.status) where.status = filters.status;
    if (filters?.studentId) {
      where.students = {
        some: { studentId: filters.studentId },
      };
    }

    return prisma.case.findMany({
      where,
      orderBy: { date: "desc" },
      include: {
        students: { include: { student: true } },
        creator: { select: { id: true, name: true, email: true } },
      },
    });
  }

  /**
   * Obtiene el detalle completo de un caso
   */
  static async getCaseById(id: string) {
    return prisma.case.findUnique({
      where: { id },
      include: {
        students: { include: { student: true } },
        histories: {
          orderBy: { date: 'desc' },
          include: { user: { select: { name: true } } }
        },
        followUps: {
          orderBy: { date: 'desc' },
          include: { user: { select: { name: true } } }
        },
        measures: {
          orderBy: { date: 'desc' },
          include: { user: { select: { name: true } }, student: { select: { fullname: true } } }
        },
        evidences: {
          orderBy: { uploadedAt: 'desc' }
        },
        creator: { select: { name: true } }
      },
    });
  }

  /**
   * Crea un nuevo caso y registra el historial inicial
   */
  static async createCase(data: {
    description: string;
    date: Date;
    type: string;
    studentIds: string[];
    creatorId: string;
  }) {
    // Generación de número de caso con prefijo año y count
    const year = new Date().getFullYear();
    const count = await prisma.case.count({ where: { date: { gte: new Date(`${year}-01-01`) } } });
    const caseNumber = `CASO-${year}-${(count + 1).toString().padStart(4, "0")}`;

    const newCase = await prisma.case.create({
      data: {
        caseNumber,
        description: data.description,
        date: data.date,
        type: data.type,
        creatorId: data.creatorId,
        students: {
          create: data.studentIds.map((studentId) => ({
            student: { connect: { id: studentId } },
          })),
        },
      },
    });

    // Registrar en el historial
    await this.addHistory(newCase.id, data.creatorId, "Creación de Caso", "Se ha registrado el caso inicial.");

    return newCase;
  }

  /**
   * Cambia el estado del caso
   */
  static async updateStatus(caseId: string, status: string, userId: string, justification?: string) {
    const current = await prisma.case.findUnique({ where: { id: caseId } });
    if (!current) throw new Error("Caso no encontrado");

    if (current.status === "CLOSED" && status === "OPEN" && !justification) {
      throw new Error("Se requiere justificación para reabrir un caso cerrado.");
    }

    const updated = await prisma.case.update({
      where: { id: caseId },
      data: { status },
    });

    await this.addHistory(
      caseId,
      userId,
      "Cambio de Estado",
      `Estado cambiado de ${current.status} a ${status}. ${justification ? `Justificación: ${justification}` : ""}`
    );

    return updated;
  }

  /**
   * Asocia un nuevo estudiante a un caso existente
   */
  static async addStudentToCase(caseId: string, studentId: string, userId: string) {
    const student = await prisma.student.findUnique({ where: { id: studentId } });
    if (!student) throw new Error("Estudiante no encontrado");

    await prisma.caseStudent.create({
      data: { caseId, studentId },
    });

    await this.addHistory(
      caseId,
      userId,
      "Asociación de Estudiante",
      `Se ha vinculado al estudiante ${student.fullname} (${student.identification}) al caso.`
    );
  }

  /**
   * Función interna para agregar al historial intocable
   */
  static async addHistory(caseId: string, userId: string, action: string, description: string) {
    return prisma.caseHistory.create({
      data: { caseId, userId, action, description },
    });
  }

  /**
   * Agregar seguimiento
   */
  static async addFollowUp(caseId: string, userId: string, description: string, date: Date) {
    const followUp = await prisma.followUp.create({
      data: { caseId, userId, description, date },
    });

    await this.addHistory(caseId, userId, "Acción de Seguimiento", `Seguimiento (${date.toISOString().split("T")[0]}): ${description}`);
    return followUp;
  }

  /**
   * Agregar medida
   */
  static async addMeasure(
    caseId: string,
    userId: string,
    studentId: string,
    type: string,
    description: string,
    date: Date
  ) {
    const measure = await prisma.measure.create({
      data: { caseId, userId, studentId, type, description, date },
    });

    await this.addHistory(caseId, userId, "Medida Aplicada", `(${type}): ${description}`);
    return measure;
  }

  /**
   * Adjuntar Evidencia (información del path)
   */
  static async addEvidence(
    caseId: string,
    userId: string,
    name: string,
    url: string,
    fileType: string,
    description?: string
  ) {
    const evidence = await prisma.evidence.create({
      data: { caseId, name, url, fileType, description },
    });

    await this.addHistory(caseId, userId, "Evidencia Adjuntada", `Se adjuntó el archivo: ${name}`);
    return evidence;
  }
}

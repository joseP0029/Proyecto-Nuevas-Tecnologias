"use server";

import { StudentService } from "@/services/studentService";
import { revalidatePath } from "next/cache";

export async function createStudentAction(data: { identification: string; fullname: string; grade: string }) {
  try {
    const student = await StudentService.createStudent(data);
    revalidatePath("/dashboard/students");
    return { success: true, student };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateStudentAction(id: string, data: { identification?: string; fullname?: string; grade?: string }) {
  try {
    const student = await StudentService.updateStudent(id, data);
    revalidatePath("/dashboard/students");
    return { success: true, student };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function deactivateStudentAction(id: string) {
  try {
    await StudentService.deactivateStudent(id);
    revalidatePath("/dashboard/students");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function importStudentsAction(fileText: string) {
  try {
    // Basic CSV parsing since PapaParse is better used client-side for file reading, 
    // or we can pass parsed JSON to this action. We'll expect JSON string from client.
    const students = JSON.parse(fileText);
    const result = await StudentService.importStudents(students);
    revalidatePath("/dashboard/students");
    return { success: true, result };
  } catch (error: any) {
    return { success: false, error: "Error procesando el archivo: " + error.message };
  }
}

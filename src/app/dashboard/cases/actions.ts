"use server";

import { CaseService } from "@/services/caseService";
import { revalidatePath } from "next/cache";

export async function createCaseAction(data: { description: string; date: Date; type: string; studentIds: string[]; creatorId: string }) {
  try {
    const newCase = await CaseService.createCase(data);
    revalidatePath("/dashboard/cases");
    return { success: true, case: newCase };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateCaseStatusAction(caseId: string, status: string, userId: string, justification?: string) {
  try {
    const updated = await CaseService.updateStatus(caseId, status, userId, justification);
    revalidatePath("/dashboard/cases");
    revalidatePath(`/dashboard/cases/${caseId}`);
    return { success: true, case: updated };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function addStudentToCaseAction(caseId: string, studentId: string, userId: string) {
  try {
    await CaseService.addStudentToCase(caseId, studentId, userId);
    revalidatePath(`/dashboard/cases/${caseId}`);
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function addFollowUpAction(caseId: string, userId: string, description: string, date: Date) {
  try {
    await CaseService.addFollowUp(caseId, userId, description, date);
    revalidatePath(`/dashboard/cases/${caseId}`);
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function addMeasureAction(caseId: string, userId: string, studentId: string, type: string, description: string, date: Date) {
  try {
    await CaseService.addMeasure(caseId, userId, studentId, type, description, date);
    revalidatePath(`/dashboard/cases/${caseId}`);
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function addEvidenceAction(caseId: string, userId: string, name: string, url: string, fileType: string, description?: string) {
  try {
    await CaseService.addEvidence(caseId, userId, name, url, fileType, description);
    revalidatePath(`/dashboard/cases/${caseId}`);
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

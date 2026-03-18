"use server";

import { UserService } from "@/services/userService";
import { revalidatePath } from "next/cache";

export async function createUserAction(data: { name: string; email: string; role: string }) {
  try {
    const user = await UserService.createUser(data);
    revalidatePath("/dashboard/users");
    return { success: true, user };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateUserStatusAction(id: string, active: boolean) {
  try {
    await UserService.toggleUserStatus(id, active);
    revalidatePath("/dashboard/users");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function resetPasswordAction(id: string) {
  try {
    const tempPassword = await UserService.resetPassword(id);
    return { success: true, tempPassword };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

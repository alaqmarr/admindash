"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { auth, clerkClient } from "@clerk/nextjs/server";
import * as schemas from "@/lib/schema";

/**
 * Creates a new Clerk user from the admin dashboard.
 * Requires the logged-in user to have an "admin" role.
 */
export async function createUser(data: z.infer<typeof schemas.createUserSchema>) {
  // 1. Check for admin authentication
  const { userId, sessionClaims } = await auth();
  if (!userId || (sessionClaims?.metadata as { role?: string })?.role !== "admin") {
    return { success: false, message: "Error: Not authorized" };
  }

  // 2. Validate form data
  const validatedFields = schemas.createUserSchema.safeParse(data);
  if (!validatedFields.success) {
    return { success: false, message: "Invalid fields." };
  }

  const { email, password, firstName, lastName, role } = validatedFields.data;

  try {
    // 3. Call the Clerk Backend API to create the user
    const client = await clerkClient();
    await client.users.createUser({
      emailAddress: [email],
      password: password,
      firstName: firstName,
      lastName: lastName,
      publicMetadata: {
        role: role, // Sets the new user's role (e.g., "user")
      },
    });

    revalidatePath("/users");
    return { success: true, message: "User created successfully" };
  } catch (error: any) {
    console.error("[USER_CREATE_ERROR]", error);
    // Handle common Clerk errors (e.g., email already exists)
    if (error.errors && error.errors.length > 0) {
      return { success: false, message: error.errors[0].longMessage };
    }
    return { success: false, message: "Failed to create user" };
  }
}

/**
 * Deletes a Clerk user.
 * Requires the logged-in user to have an "admin" role.
 */
export async function deleteUser(id: string) {
  const { userId, sessionClaims } = await auth();
    const userRole = (sessionClaims?.metadata as { role?: string })?.role;
  if (!userId || userRole !== "admin") {
    return { success: false, message: "Error: Not authorized" };
  }
  // Prevent admin from deleting themselves
  if (userId === id) {
     return { success: false, message: "Cannot delete your own account." };
  }
  try {
    const client = await clerkClient();
    await client.users.deleteUser(id);

    revalidatePath("/users");
    revalidatePath("/users");
    return { success: true, message: "User deleted successfully" };
  } catch (error: any) {
    console.error("[USER_DELETE_ERROR]", error);
    if (error.errors && error.errors.length > 0) {
      return { success: false, message: error.errors[0].longMessage };
    }
    return { success: false, message: "Failed to delete user" };
  }
}

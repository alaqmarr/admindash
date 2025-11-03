"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { auth } from "@clerk/nextjs/server"; // Use Clerk auth
import { db } from "@/lib/db";
import * as schema from "@/lib/schema";
import { PrismaClientKnownRequestError } from "@/app/prisma/runtime/library";

// --- CREATE BRAND ---
export async function createBrand(data: z.infer<typeof schema.brandSchema>) {
  const session = await auth();
  if (!session?.userId) {
    return { success: false, message: "Not authenticated" };
  }


  const { name } = data;

  try {
    await db.brand.create({
      data: { name },
    });
    revalidatePath("/brands");
    return { success: true, message: "Brand created successfully" };
  } catch (error) {
    console.error("[BRAND_CREATE_ERROR]", error);
    if (error instanceof PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return {
          success: false,
          message: "A brand with this name already exists.",
        };
      }
    }
    return { success: false, message: "Failed to create brand" };
  }
}

// --- UPDATE BRAND ---
export async function updateBrand(data: z.infer<typeof schema.updateBrandSchema>) {
  const session = await auth();
  if (!session?.userId) {
    return { success: false, message: "Not authenticated" };
  }

  const validatedFields = schema.updateBrandSchema.safeParse(data);
  if (!validatedFields.success) {
    return { success: false, message: "Invalid fields." };
  }

  const { id, name } = validatedFields.data;

  try {
    await db.brand.update({
      where: { id },
      data: { name },
    });
    revalidatePath("/brands");
    return { success: true, message: "Brand updated successfully" };
  } catch (error) {
    console.error("[BRAND_UPDATE_ERROR]", error);
    if (error instanceof PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return {
          success: false,
          message: "A brand with this name already exists.",
        };
      }
    }
    return { success: false, message: "Failed to update brand" };
  }
}

// --- DELETE BRAND ---
export async function deleteBrand(id: string) {
  const session = await auth();
  if (!session?.userId) {
    return { success: false, message: "Not authenticated" };
  }

  if (!id) {
    return { success: false, message: "Invalid Brand ID." };
  }

  try {
    await db.brand.delete({
      where: { id },
    });
    revalidatePath("/brands");
    return { success: true, message: "Brand deleted successfully" };
  } catch (error) {
    console.error("[BRAND_DELETE_ERROR]", error);
    if (error instanceof PrismaClientKnownRequestError) {
      if (error.code === "P2003") {
        return {
          success: false,
          message:
            "Cannot delete brand. It is still linked to one or more products.",
        };
      }
    }
    return { success: false, message: "Failed to delete brand" };
  }
}


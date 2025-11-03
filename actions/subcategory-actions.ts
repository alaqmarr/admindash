"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { auth } from "@clerk/nextjs/server"; // Use Clerk auth
import { db } from "@/lib/db";
import {
  createSubcategorySchema,
  updateSubcategorySchema,
} from "@/lib/schema";
import { Prisma } from "@prisma/client";
import { PrismaClientKnownRequestError } from "@/app/prisma/runtime/library";

// --- CREATE SUBCATEGORY ---
export async function createSubcategory(
  data: z.infer<typeof createSubcategorySchema>
) {
  const session = await auth();
  if (!session?.userId) {
    return { success: false, message: "Not authenticated" };
  }


  try {
    await db.subcategory.create({
      data: data,
    });
    revalidatePath("/categories");
    return { success: true, message: "Subcategory created." };
  } catch (error) {
    if (error instanceof PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return {
          success: false,
          message: "A subcategory with this name already exists in this category.",
        };
      }
    }
    return { success: false, message: "Failed to create subcategory." };
  }
}

// --- UPDATE SUBCATEGORY ---
export async function updateSubcategory(
  data: z.infer<typeof updateSubcategorySchema>
) {
  const session = await auth();
  if (!session?.userId) {
    return { success: false, message: "Not authenticated" };
  }

  const validatedFields = updateSubcategorySchema.safeParse(data);
  if (!validatedFields.success) {
    return { success: false, message: "Invalid fields." };
  }

  const { id, name } = validatedFields.data;

  try {
    await db.subcategory.update({
      where: { id },
      data: { name },
    });
    revalidatePath("/categories");
    return { success: true, message: "Subcategory updated." };
  } catch (error) {
     if (error instanceof PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return {
          success: false,
          message: "A subcategory with this name already exists in this category.",
        };
      }
    }
    return { success: false, message: "Failed to update subcategory." };
  }
}

// --- DELETE SUBCATEGORY ---
export async function deleteSubcategory(id: string) {
  const session = await auth();
  if (!session?.userId) {
    return { success: false, message: "Not authenticated" };
  }

  try {
    await db.subcategory.delete({
      where: { id },
    });
    revalidatePath("/categories");
    return { success: true, message: "Subcategory deleted." };
  } catch (error) {
    if (error instanceof PrismaClientKnownRequestError) {
      if (error.code === "P2003" || error.code === "P2014") {
        return {
          success: false,
          message: "Cannot delete. Subcategory is linked to one or more products.",
        };
      }
    }
    return { success: false, message: "Failed to delete subcategory." };
  }
}

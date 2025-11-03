"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { auth } from "@clerk/nextjs/server"; // Use Clerk auth
import { db } from "@/lib/db";
import { createCategorySchema, updateCategorySchema } from "@/lib/schema";
import { Prisma } from "@prisma/client";
import { PrismaClientKnownRequestError } from "@/app/prisma/runtime/library";

// --- CREATE CATEGORY (with Subcategories) ---
export async function createCategory(
  data: z.infer<typeof createCategorySchema>
) {
  const session = await auth();
  if (!session?.userId) {
    return { success: false, message: "Not authenticated" };
  }

  const { name, subcategories } = data;

  try {
    await db.$transaction(async (tx) => {
      const category = await tx.category.create({
        data: { name: name },
      });

      if (subcategories && subcategories.length > 0) {
        // Filter out any empty strings that might have been submitted
        const validSubcategories = subcategories
          .map(sub => ({ name: sub.name.trim(), categoryId: category.id }))
          .filter(sub => sub.name.length > 0);
          
        if (validSubcategories.length > 0) {
          await tx.subcategory.createMany({
            data: validSubcategories,
          });
        }
      }
    });

    revalidatePath("/categories");
    return { success: true, message: "Category created successfully" };
  } catch (error) {
    console.error("[CATEGORY_CREATE_ERROR]", error);
    if (error instanceof PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return {
          success: false,
          message: "A category with this name already exists.",
        };
      }
    }
    return { success: false, message: "Failed to create category" };
  }
}

// --- UPDATE CATEGORY ---
export async function updateCategory(
  data: z.infer<typeof updateCategorySchema>
) {
  const session = await auth();
  if (!session?.userId) {
    return { success: false, message: "Not authenticated" };
  }

  const validatedFields = updateCategorySchema.safeParse(data);
  if (!validatedFields.success) {
    return { success: false, message: "Invalid fields." };
  }

  const { id, name } = validatedFields.data;

  try {
    await db.category.update({
      where: { id: id },
      data: { name: name },
    });

    revalidatePath("/categories");
    return { success: true, message: "Category updated successfully" };
  } catch (error) {
    console.error("[CATEGORY_UPDATE_ERROR]", error);
    if (error instanceof PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return {
          success: false,
          message: "A category with this name already exists.",
        };
      }
    }
    return { success: false, message: "Failed to update category" };
  }
}

// --- DELETE CATEGORY ---
export async function deleteCategory(id: string) {
  const session = await auth();
  if (!session?.userId) {
    return { success: false, message: "Not authenticated" };
  }

  if (!id) {
    return { success: false, message: "Invalid Category ID." };
  }

  try {
    // onDelete: Cascade in your schema will handle deleting subcategories
    await db.category.delete({
      where: { id: id },
    });

    revalidatePath("/categories");
    return { success: true, message: "Category deleted successfully" };
  } catch (error) {
    console.error("[CATEGORY_DELETE_ERROR]", error);
    if (error instanceof PrismaClientKnownRequestError) {
      if (error.code === "P2003" || error.code === "P2014") {
        return {
          success: false,
          message:
            "Cannot delete category. It is still linked to one or more products.",
        };
      }
    }
    return { success: false, message: "Failed to delete category" };
  }
}


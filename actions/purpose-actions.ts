"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { auth } from "@clerk/nextjs/server"; // Use Clerk auth
import { db } from "@/lib/db";
import { purposeSchema, updatePurposeSchema } from "@/lib/schema";
import { PrismaClientKnownRequestError } from "@/app/prisma/runtime/library";

// --- CREATE PURPOSE ---
export async function createPurpose(data: z.infer<typeof purposeSchema>) {
  const session = await auth();
  if (!session?.userId) {
    return { success: false, message: "Not authenticated" };
  }

  const { name, subcategoryIds } = data;

  try {
    // Create the purpose and connect it to the subcategories in one go
    await db.purpose.create({
      data: {
        name,
        subcategories: {
          connect: subcategoryIds.map((id) => ({ id: id })),
        },
      },
    });

    revalidatePath("/purposes");
    return { success: true, message: "Purpose created successfully" };
  } catch (error) {
    console.error("[PURPOSE_CREATE_ERROR]", error);
    if (error instanceof PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return {
          success: false,
          message: "A purpose with this name already exists.",
        };
      }
    }
    return { success: false, message: "Failed to create purpose" };
  }
}

// --- UPDATE PURPOSE ---
export async function updatePurpose(data: z.infer<typeof updatePurposeSchema>) {
  const session = await auth();
  if (!session?.userId) {
    return { success: false, message: "Not authenticated" };
  }

  const validatedFields = updatePurposeSchema.safeParse(data);
  if (!validatedFields.success) {
    return { success: false, message: "Invalid fields." };
  }

  const { id, name, subcategoryIds } = validatedFields.data;

  try {
    // To update a many-to-many, we use `set` to replace all
    // existing connections with the new list.
    await db.purpose.update({
      where: { id },
      data: {
        name,
        subcategories: {
          set: subcategoryIds.map((id) => ({ id: id })),
        },
      },
    });

    revalidatePath("/purposes");
    return { success: true, message: "Purpose updated successfully" };
  } catch (error) {
    console.error("[PURPOSE_UPDATE_ERROR]", error);
    if (error instanceof PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return {
          success: false,
          message: "A purpose with this name already exists.",
        };
      }
    }
    return { success: false, message: "Failed to update purpose" };
  }
}

// --- DELETE PURPOSE ---
export async function deletePurpose(id: string) {
  const session = await auth();
  if (!session?.userId) {
    return { success: false, message: "Not authenticated" };
  }

  if (!id) {
    return { success: false, message: "Invalid Purpose ID." };
  }

  try {
    await db.purpose.delete({
      where: { id },
    });
    revalidatePath("/purposes");
    return { success: true, message: "Purpose deleted successfully" };
  } catch (error) {
    console.error("[PURPOSE_DELETE_ERROR]", error);
    if (error instanceof PrismaClientKnownRequestError) {
      if (error.code === "P2003") {
        return {
          success: false,
          message:
            "Cannot delete purpose. It is still linked to one or more products.",
        };
      }
    }
    return { success: false, message: "Failed to delete purpose" };
  }
}


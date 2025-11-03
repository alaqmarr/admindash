"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import * as schemas from "@/lib/schema"; // Correct import for safeParse
import { PrismaClientKnownRequestError } from "@/app/prisma/runtime/library"; // Correct import path

// --- CREATE PRODUCT ---
export async function createProduct(
  data: schemas.ProductFormValues // Use the exported type
) {
  try {
    const session = await auth();
    if (!session?.userId) {
      return { success: false, message: "Not authenticated" };
    }

    const validatedFields = schemas.createProductSchema.safeParse(data);

    if (!validatedFields.success) {
      return { success: false, message: "Invalid fields." };
    }

    const {
      name,
      description,
      imageUrl,
      amount,
      stock,
      brandId,
      categoryId,
      subcategoryId,
      purposeId,
    } = validatedFields.data;

    await db.product.create({
      data: {
        name,
        description: description || null,
        imageUrl: imageUrl || null,
        amount: amount || null,
        stock: stock || null,
        brandId,
        categoryId,
        subcategoryId,
        purposeId,
      },
    });

    revalidatePath("/products");
    return { success: true, message: "Product created successfully" };
  } catch (error) {
    console.error("[PRODUCT_CREATE_ERROR]", error);
    if (error instanceof PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return {
          success: false,
          message: "A product with this name already exists.",
        };
      }
    }
    return { success: false, message: "Failed to create product" };
  }
}

// --- UPDATE PRODUCT ---
export async function updateProduct(
  data: z.infer<typeof schemas.updateProductSchema>
) {
  try {
    const session = await auth();
    if (!session?.userId) {
      return { success: false, message: "Not authenticated" };
    }

    const validatedFields = schemas.updateProductSchema.safeParse(data);

    if (!validatedFields.success) {
      return { success: false, message: "Invalid fields." };
    }

    const {
      id,
      name,
      description,
      imageUrl,
      amount,
      stock,
      brandId,
      categoryId,
      subcategoryId,
      purposeId,
    } = validatedFields.data;

    await db.product.update({
      where: { id: id },
      data: {
        name,
        description: description || null,
        imageUrl: imageUrl || null,
        amount: amount || null,
        stock: stock || null,
        brandId,
        categoryId,
        subcategoryId,
        purposeId,
      },
    });

    revalidatePath("/products");
    return { success: true, message: "Product updated successfully" };
  } catch (error) {
    console.error("[PRODUCT_UPDATE_ERROR]", error);
    if (error instanceof PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return {
          success: false,
          message: "A product with this name already exists.",
        };
      }
    }
    return { success: false, message: "Failed to update product" };
  }
}

// --- DELETE PRODUCT ---
export async function deleteProduct(id: string) {
  try {
    const session = await auth();
    if (!session?.userId) {
      return { success: false, message: "Not authenticated" };
    }

    if (!id) {
      return { success: false, message: "Invalid Product ID." };
    }

    await db.product.delete({
      where: { id: id },
    });

    revalidatePath("/products");
    return { success: true, message: "Product deleted successfully" };
  } catch (error) {
    console.error("[PRODUCT_DELETE_ERROR]", error);
    return { success: false, message: "Failed to delete product" };
  }
}

// --- GET SUBCATEGORIES FOR CATEGORY (for cascading dropdown) ---
export async function getSubcategoriesForCategory(categoryId: string) {
  try {
    const session = await auth();
    if (!session?.userId) {
      return { success: false, message: "Not authenticated", data: [] };
    }

    const subcategories = await db.subcategory.findMany({
      where: { categoryId: categoryId },
      orderBy: { name: "asc" },
    });
    return { success: true, message: "", data: subcategories };
  } catch (error) {
    return { success: false, message: "Failed to fetch subcategories", data: [] };
  }
}

// --- GET PURPOSES FOR SUBCATEGORY (for cascading dropdown) ---
export async function getPurposesForSubcategory(subcategoryId: string) {
  try {
    const session = await auth();
    if (!session?.userId) {
      return { success: false, message: "Not authenticated", data: [] };
    }

    const subcategoryWithPurposes = await db.subcategory.findUnique({
      where: { id: subcategoryId },
      include: {
        purposes: {
          orderBy: { name: "asc" },
        },
      },
    });

    const purposes = subcategoryWithPurposes
      ? subcategoryWithPurposes.purposes
      : [];
    return { success: true, message: "", data: purposes };
  } catch (error) {
    return { success: false, message: "Failed to fetch purposes", data: [] };
  }
}


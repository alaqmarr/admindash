import { z } from "zod";

// --- Category Schemas ---
export const createCategorySchema = z.object({
  name: z.string().min(1, "Category name is required"),
  subcategories: z
    .array(
      z.object({
        name: z.string().min(1, "Subcategory name cannot be empty"),
      })
    )
    .optional(),
});

export const updateCategorySchema = z.object({
  id: z.string(),
  name: z.string().min(1, "Category name is required"),
});

// --- Subcategory Schemas ---
export const createSubcategorySchema = z.object({
  name: z.string().min(1, "Subcategory name is required"),
  categoryId: z.string(),
});

export const updateSubcategorySchema = z.object({
  id: z.string(),
  name: z.string().min(1, "Subcategory name is required"),
});

// --- Product Schemas ---
// Base for the form
export const productFormSchema = z.object({
  name: z.string().min(1, "Product name is required"),
  description: z.string().optional(),
  imageUrl: z.string().optional(),
  amount: z.coerce.number().min(0, "Amount must be 0 or more").optional(),
  stock: z.coerce.number().int("Stock must be a whole number").optional(),
  brandId: z.string().min(1, "Brand is required"),
  categoryId: z.string().min(1, "Category is required"),
  subcategoryId: z.string().min(1, "Subcategory is required"),
  purposeId: z.string().min(1, "Purpose is required"),
});

// Type for client-side form
export type ProductFormValues = z.infer<typeof productFormSchema>;

// Schema for the 'create' server action
export const createProductSchema = productFormSchema;

// Schema for the 'update' server action
export const updateProductSchema = productFormSchema.extend({
  id: z.string(),
});

// --- Brand Schemas ---
export const brandSchema = z.object({
  name: z.string().min(1, "Brand name is required"),
});

export const updateBrandSchema = brandSchema.extend({
  id: z.string(),
});

// --- Purpose Schemas ---
export const purposeSchema = z.object({
  name: z.string().min(1, "Purpose name is required"),
  // This will hold the IDs of the subcategories to link
  subcategoryIds: z
    .array(z.string())
    .min(1, "At least one subcategory must be selected"),
});

export const updatePurposeSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "Purpose name is required"),
  subcategoryIds: z
    .array(z.string())
    .min(1, "At least one subcategory must be selected"),
});

// --- Contact Form Schema ---
export const contactFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  subject: z.string().min(1, "Subject is required"),
  message: z.string().min(1, "Message is required"),
  phone: z.string().optional(),
});

// --- User Management Schema ---
export const createUserSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().optional(),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(["admin", "user"]),
});


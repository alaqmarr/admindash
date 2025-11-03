"use client";

import { useEffect, useState, useActionState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type SubmitHandler, type Resolver } from "react-hook-form";
import toast from "react-hot-toast";
import { useDropzone } from "react-dropzone";

import {
  Brand,
  Category,
  Subcategory,
  Purpose,
} from "@/app/prisma/client";
import { productFormSchema, ProductFormValues } from "@/lib/schema";
import {
  createProduct,
  updateProduct,
  getSubcategoriesForCategory,
  getPurposesForSubcategory,
} from "@/actions/product-actions";
import { ProductColumn } from "./ProductColumns"; // Import the type-safe column

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, UploadCloud, X } from "lucide-react";

// This type must match the `dependencies` prop
type FormDependencies = {
  brands: Brand[];
  categories: Category[];
};

// The form's initial data is a `ProductColumn` (if editing) or null (if creating)
type InitialDataType = ProductColumn | null;

interface ProductFormProps {
  initialData: InitialDataType;
  dependencies: FormDependencies;
  shouldCloseOnSuccess?: boolean; // Flag to indicate if drawer should close (for edit mode)
}
export const ProductForm: React.FC<ProductFormProps> = ({
  initialData,
  dependencies,
  shouldCloseOnSuccess = false,
}) => {
  const router = useRouter();
  const [isClient, setIsClient] = useState(false);

  // Set client-side flag after mount
  useEffect(() => {
    setIsClient(true);
  }, []);

  // State for cascading dropdowns
  const [filteredSubcategories, setFilteredSubcategories] = useState<
    Subcategory[]
  >([]);
  const [filteredPurposes, setFilteredPurposes] = useState<Purpose[]>([]);

  // --- Dropzone State ---
  const [isUploading, setIsUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(
    initialData?.imageUrl || null
  );

  const isEditMode = !!initialData;
  const schema = productFormSchema; // Use the same schema for both
  const toastMessage = isEditMode ? "Product updated." : "Product created.";
  const actionLabel = isEditMode ? "Save changes" : "Create";
  // --- Form Setup ---
  const form = useForm<ProductFormValues>({
    // Cast the resolver so the generic TFieldValues aligns with ProductFormValues.
    // This resolves type incompatibilities between zodResolver's inferred field
    // types and the explicit ProductFormValues (e.g. coerced numbers).
    resolver: zodResolver(schema) as Resolver<ProductFormValues, any>,
    defaultValues: {
      name: initialData?.name || "",
      description: initialData?.description || "",
      imageUrl: initialData?.imageUrl || "",
      amount: initialData?.amount || 0,
      stock: initialData?.stock || 0,
      brandId: initialData?.brandId || "",
      categoryId: initialData?.categoryId || "",
      subcategoryId: initialData?.subcategoryId || "",
      purposeId: initialData?.purposeId || "",
    },
  });

  // --- ActionState Hooks (React 19) ---
  const [createState, createAction, isCreatePending] = useActionState(
    async (
      _state: { success: boolean; message: string },
      payload: ProductFormValues
    ) => createProduct(payload),
    { success: false, message: "" }
  );

  const [updateState, updateAction, isUpdatePending] = useActionState(
    async (
      _state: { success: boolean; message: string },
      payload: ProductFormValues
    ) => {
      if (!initialData?.id)
        return { success: false, message: "Product ID is missing." };
      // Add the ID for the update action
      return updateProduct({ ...payload, id: initialData.id });
    },
    { success: false, message: "" }
  );

  const isPending = isCreatePending || isUpdatePending || isUploading;

  // --- Watch for Category/Subcategory changes ---
  const watchedCategoryId = form.watch("categoryId");
  const watchedSubcategoryId = form.watch("subcategoryId");
  const watchedImageUrl = form.watch("imageUrl");

  // Sync preview state with form state
  useEffect(() => {
    setPreview(watchedImageUrl || null);
  }, [watchedImageUrl]);

  // --- Cloudinary Upload Logic ---
  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      if (acceptedFiles.length === 0 || isPending) return;

      const file = acceptedFiles[0];
      const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
      const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

      if (!cloudName || !uploadPreset) {
        toast.error("Cloudinary environment variables are not configured.");
        return;
      }

      setIsUploading(true);
      const uploadToast = toast.loading("Uploading image...");

      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", uploadPreset);

      try {
        const response = await fetch(
          `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
          {
            method: "POST",
            body: formData,
          }
        );

        if (!response.ok) throw new Error("Upload failed");

        const result = await response.json();
        form.setValue("imageUrl", result.secure_url, { shouldValidate: true });
        setPreview(result.secure_url);

        toast.success("Image uploaded!", { id: uploadToast });
      } catch (error) {
        toast.error("Image upload failed. Please try again.", {
          id: uploadToast,
        });
      } finally {
        setIsUploading(false);
      }
    },
    [form, isPending]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [] },
    multiple: false,
    disabled: isPending,
  });
  // ------------------------------

  // Effect to fetch subcategories
  useEffect(() => {
    if (watchedCategoryId) {
      setFilteredPurposes([]); // Clear purposes
      
      // Only reset subcategory if it's not an initial load in edit mode
      if (form.getValues("categoryId") !== initialData?.categoryId) {
        form.setValue("subcategoryId", "");
        form.setValue("purposeId", "");
      }

      getSubcategoriesForCategory(watchedCategoryId).then((result) => {
        if (result.success) setFilteredSubcategories(result.data);
        else toast.error(result.message);
      });
    } else {
      setFilteredSubcategories([]);
    }
  }, [watchedCategoryId, form, initialData]);

  // Effect to fetch purposes
  useEffect(() => {
    if (watchedSubcategoryId) {
      // Only reset purpose if it's not an initial load in edit mode
      if (form.getValues("subcategoryId") !== initialData?.subcategoryId) {
        form.setValue("purposeId", "");
      }
      
      getPurposesForSubcategory(watchedSubcategoryId).then((result) => {
        if (result.success) setFilteredPurposes(result.data);
        else toast.error(result.message);
      });
    } else {
      setFilteredPurposes([]);
    }
  }, [watchedSubcategoryId, form, initialData]);

  // Effect to pre-populate dropdowns in Edit Mode
  useEffect(() => {
    if (isEditMode && initialData) {
      // Pre-populate dropdowns
      if (initialData.categoryId) {
        getSubcategoriesForCategory(initialData.categoryId).then((result) => {
          if (result.success) setFilteredSubcategories(result.data);
        });
      }
      if (initialData.subcategoryId) {
        getPurposesForSubcategory(initialData.subcategoryId).then(
          (result) => {
            if (result.success) setFilteredPurposes(result.data);
          }
        );
      }
    }
  }, [isEditMode, initialData]);

  // Effect to show toast on action success/error
  useEffect(() => {
    const state = isEditMode ? updateState : createState;
    if (state.success) {
      toast.success(toastMessage);
      router.refresh();
      if (isEditMode && shouldCloseOnSuccess) {
        router.back(); // Navigate back when in edit mode
      } else if (!isEditMode) {
        router.push("/products"); // Redirect from "New" page
      }
    } else if (state.message) {
      toast.error(state.message);
    }
  }, [updateState, createState, isEditMode, toastMessage, router, shouldCloseOnSuccess]);

  // --- Defensive checks for render ---
  const brands = dependencies?.brands || [];
  const categories = dependencies?.categories || [];

  if (!isClient) {
    return (
      <div className="flex h-96 w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  // --- Main Submit Handler ---
  const onSubmit: SubmitHandler<ProductFormValues> = (values) => {
    if (isUploading) {
      toast.error("Please wait for image to finish uploading.");
      return;
    }
    if (isEditMode) {
      updateAction(values);
    } else {
      createAction(values);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        {/* --- Image Upload Field --- */}
        <FormItem>
          <FormLabel>Product Image</FormLabel>
          <FormControl>
            {preview ? (
              <div className="relative h-64 w-full max-w-sm">
                <Image
                  src={preview}
                  alt="Product preview"
                  fill
                  className="rounded-md object-cover"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="absolute -right-2 -top-2 h-7 w-7 rounded-full"
                  onClick={() => {
                    form.setValue("imageUrl", "", { shouldValidate: true });
                  }}
                  disabled={isPending}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <div
                {...getRootProps()}
                className={`flex h-64 w-full max-w-sm cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed border-muted-foreground/30 p-4 transition-colors ${
                  isDragActive ? "border-primary" : ""
                } ${isPending ? "cursor-not-allowed opacity-50" : ""}`}
              >
                <input {...getInputProps()} />
                {isUploading ? (
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                ) : (
                  <>
                    <UploadCloud className="h-8 w-8 text-muted-foreground" />
                    <p className="mt-2 text-center text-sm text-muted-foreground">
                      {isDragActive
                        ? "Drop the image here"
                        : "Drag 'n' drop an image here, or click to select"}
                    </p>
                  </>
                )}
              </div>
            )}
          </FormControl>
          <FormMessage />
        </FormItem>

        {/* --- Form Fields Grid --- */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {/* --- Name --- */}
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <Input
                    disabled={isPending}
                    placeholder="Product name"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* --- Brand --- */}
          <FormField
            control={form.control}
            name="brandId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Brand</FormLabel>
                <Select
                  disabled={isPending || brands.length === 0}
                  onValueChange={field.onChange}
                  value={field.value}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a brand" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {brands.length === 0 ? (
                      <SelectItem value="no-brands" disabled>
                        No brands found. Please create one first.
                      </SelectItem>
                    ) : (
                      brands.map((brand) => (
                        <SelectItem key={brand.id} value={brand.id}>
                          {brand.name}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* --- Category --- */}
          <FormField
            control={form.control}
            name="categoryId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Category</FormLabel>
                <Select
                  disabled={isPending || categories.length === 0}
                  onValueChange={field.onChange}
                  value={field.value}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {categories.length === 0 ? (
                      <SelectItem value="no-categories" disabled>
                        No categories found. Please create one first.
                      </SelectItem>
                    ) : (
                      categories.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* --- Subcategory (Dynamic) --- */}
          <FormField
            control={form.control}
            name="subcategoryId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Subcategory</FormLabel>
                <Select
                  disabled={isPending || filteredSubcategories.length === 0}
                  onValueChange={field.onChange}
                  value={field.value}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a subcategory" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {filteredSubcategories.length === 0 ? (
                      <SelectItem value="no-sub" disabled>
                        {watchedCategoryId
                          ? "No subcategories found"
                          : "Select a category first"}
                      </SelectItem>
                    ) : (
                      filteredSubcategories.map((subcategory) => (
                        <SelectItem key={subcategory.id} value={subcategory.id}>
                          {subcategory.name}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* --- Purpose (Dynamic) --- */}
          <FormField
            control={form.control}
            name="purposeId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Purpose</FormLabel>
                <Select
                  disabled={isPending || filteredPurposes.length === 0}
                  onValueChange={field.onChange}
                  value={field.value}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a purpose" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {filteredPurposes.length === 0 ? (
                      <SelectItem value="no-purpose" disabled>
                        {watchedSubcategoryId
                          ? "No purposes found"
                          : "Select a subcategory first"}
                      </SelectItem>
                    ) : (
                      filteredPurposes.map((purpose) => (
                        <SelectItem key={purpose.id} value={purpose.id}>
                          {purpose.name}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* --- Amount --- */}
          <FormField
            control={form.control}
            name="amount"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Amount (in $)</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    disabled={isPending}
                    placeholder="9.99"
                    step="0.01"
                    {...field}
                    onChange={(e) => field.onChange(e.target.valueAsNumber)}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* --- Stock --- */}
          <FormField
            control={form.control}
            name="stock"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Stock</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    disabled={isPending}
                    placeholder="100"
                    step="1"
                    {...field}
                    onChange={(e) => field.onChange(e.target.valueAsNumber)}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* --- Description --- */}
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea
                  disabled={isPending}
                  placeholder="Product description..."
                  {...field}
                  value={field.value || ""} // Ensure value is not null
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* --- Buttons --- */}
        <div className="flex items-center justify-end gap-x-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => isEditMode ? router.back() : router.push("/products")}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              actionLabel
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
};


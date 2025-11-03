"use client";

import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { useActionState, useEffect } from "react";
import toast from "react-hot-toast";

import { CategoryColumn } from "./CategoryColumns";
import {
  createCategorySchema,
  updateCategorySchema,
} from "@/lib/schema";
import {
  createCategory,
  updateCategory,
} from "@/actions/category-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Loader2, PlusCircle, Trash2 } from "lucide-react";

type CategoryFormProps = {
  data: CategoryColumn | null;
  onClose: () => void;
};

type CreateFormValues = z.infer<typeof createCategorySchema>;
type UpdateFormValues = z.infer<typeof updateCategorySchema>;

export function CategoryForm({ data, onClose }: CategoryFormProps) {
  const router = useRouter();
  const isEditMode = !!data;

  const [createState, createAction, isCreatePending] = useActionState(
    // adapt signature to (state, payload) expected by useActionState
    async (_state: { success: boolean; message: string }, payload: CreateFormValues) =>
      createCategory(payload),
    { success: false, message: "" }
  );
  const [updateState, updateAction, isUpdatePending] = useActionState(
    // adapt signature to (state, payload) expected by useActionState
    async (_state: { success: boolean; message: string }, payload: UpdateFormValues) =>
      updateCategory(payload),
    { success: false, message: "" }
  );

  const isPending = isCreatePending || isUpdatePending;

  const form = useForm({
    resolver: zodResolver(
      isEditMode ? updateCategorySchema : createCategorySchema
    ),
    defaultValues: isEditMode
      ? { id: data.id, name: data.name }
      : {
          name: "",
          subcategories: [{ name: "" }], // Start with one empty subcategory
        },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "subcategories",
  });

  const onSubmit = (values: CreateFormValues | UpdateFormValues) => {
    if (isEditMode) {
      updateAction(values as UpdateFormValues);
    } else {
      createAction(values as CreateFormValues);
    }
  };

  useEffect(() => {
    if (createState.success) {
      toast.success(createState.message);
      router.refresh();
      onClose();
    } else if (createState.message) {
      toast.error(createState.message);
    }
  }, [createState, router, onClose]);

  useEffect(() => {
    if (updateState.success) {
      toast.success(updateState.message);
      router.refresh();
      onClose();
    } else if (updateState.message) {
      toast.error(updateState.message);
    }
  }, [updateState, router, onClose]);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Category Name</FormLabel>
              <FormControl>
                <Input
                  disabled={isPending}
                  placeholder="e.g., Electronics"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {!isEditMode && (
          <div className="space-y-4">
            <FormLabel>Subcategories</FormLabel>
            {fields.map((field, index) => (
              <FormField
                key={field.id}
                control={form.control}
                name={`subcategories.${index}.name`}
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center gap-2">
                      <FormControl>
                        <Input
                          disabled={isPending}
                          placeholder={`Subcategory ${index + 1}`}
                          {...field}
                        />
                      </FormControl>
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        onClick={() => remove(index)}
                        disabled={isPending || fields.length <= 1}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-2"
              onClick={() => append({ name: "" })}
              disabled={isPending}
            >
              <PlusCircle className="mr-2 h-4 w-4" />
              Add Subcategory
            </Button>
          </div>
        )}

        <Button type="submit" disabled={isPending} className="w-full">
          {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isEditMode ? "Save Changes" : "Create Category"}
        </Button>
      </form>
    </Form>
  );
}


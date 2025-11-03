"use client";

import { useState, useActionState, useEffect, useTransition } from "react";
import { Subcategory } from "@/app/prisma/client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

import {
  createSubcategory,
  updateSubcategory,
  deleteSubcategory,
} from "@/actions/subcategory-actions";
import {
  createSubcategorySchema,
  updateSubcategorySchema,
} from "@/lib/schema";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Loader2, PlusCircle, Trash2, Edit, X, Check } from "lucide-react";

type CreateFormValues = z.infer<typeof createSubcategorySchema>;
type UpdateFormValues = z.infer<typeof updateSubcategorySchema>;

interface ManageSubcategoriesDrawerProps {
  categoryId: string;
  initialSubcategories: Subcategory[];
}

// A single item in the list
function SubcategoryItem({
  subcategory,
  onDeleted,
}: {
  subcategory: Subcategory;
  onDeleted: () => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [isDeletePending, startDeleteTransition] = useTransition();

    const [updateState, updateAction, isUpdatePending] = useActionState(
    // adapt signature to (state, payload) expected by useActionState
    async (_state: { success: boolean; message: string }, payload: UpdateFormValues) =>
      updateSubcategory(payload),
    { success: false, message: "" }
  );

  const form = useForm<UpdateFormValues>({
    resolver: zodResolver(updateSubcategorySchema),
    defaultValues: { id: subcategory.id, name: subcategory.name },
  });

  const onSubmit = (values: UpdateFormValues) => {
    updateAction(values);
  };

  useEffect(() => {
    if (updateState.success) {
      toast.success(updateState.message);
      setIsEditing(false);
      onDeleted(); // Re-fetches data in parent
    } else if (updateState.message) {
      toast.error(updateState.message);
    }
  }, [updateState, onDeleted]);

  const onDelete = () => {
    if (!confirm("Are you sure you want to delete this subcategory?")) return;
    startDeleteTransition(async () => {
      const result = await deleteSubcategory(subcategory.id);
      if (result.success) {
        toast.success(result.message);
        onDeleted(); // Re-fetches data in parent
      } else {
        toast.error(result.message);
      }
    });
  };

  if (isEditing) {
    return (
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex items-center gap-2"
        >
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem className="flex-1">
                <FormControl>
                  <Input {...field} disabled={isUpdatePending} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button
            type="submit"
            size="icon"
            variant="ghost"
            disabled={isUpdatePending}
          >
            {isUpdatePending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Check className="h-4 w-4 text-green-500" />
            )}
          </Button>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            onClick={() => setIsEditing(false)}
            disabled={isUpdatePending}
          >
            <X className="h-4 w-4" />
          </Button>
        </form>
      </Form>
    );
  }

  return (
    <div className="flex items-center justify-between gap-2 rounded-md border p-2">
      <span className="font-medium">{subcategory.name}</span>
      <div className="flex items-center">
        <Button
          type="button"
          size="icon"
          variant="ghost"
          onClick={() => setIsEditing(true)}
        >
          <Edit className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          onClick={onDelete}
          disabled={isDeletePending}
        >
          {isDeletePending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Trash2 className="h-4 w-4 text-red-500" />
          )}
        </Button>
      </div>
    </div>
  );
}

// The main component for the drawer
export function ManageSubcategoriesDrawer({
  categoryId,
  initialSubcategories,
}: ManageSubcategoriesDrawerProps) {
  const router = useRouter();
  const [subcategories, setSubcategories] = useState(initialSubcategories);
    const [createState, createAction, isCreatePending] = useActionState(
      // adapt signature to (state, payload) expected by useActionState
      async (_state: { success: boolean; message: string }, payload: CreateFormValues) =>
        createSubcategory(payload),
      { success: false, message: "" }
    );

  const form = useForm<CreateFormValues>({
    resolver: zodResolver(createSubcategorySchema),
    defaultValues: { name: "", categoryId: categoryId },
  });

  const onCreatedOrUpdated = () => {
    // This simply tells the parent page to re-fetch *all* data
    // This is the simplest way to keep state in sync
    router.refresh();
  };

  useEffect(() => {
    if (createState.success) {
      toast.success(createState.message);
      form.reset({ name: "", categoryId: categoryId });
      onCreatedOrUpdated();
    } else if (createState.message) {
      toast.error(createState.message);
    }
  }, [createState, form, categoryId]);
  
  // This effect ensures that if the parent data reloads, this component reflects it
  useEffect(() => {
    setSubcategories(initialSubcategories);
  }, [initialSubcategories])

  return (
    <div className="space-y-6 p-4">
      {/* 1. List of existing subcategories */}
      <div className="space-y-2">
        <h4 className="font-medium">Existing Subcategories</h4>
        {subcategories.length > 0 ? (
          subcategories.map((sub) => (
            <SubcategoryItem
              key={sub.id}
              subcategory={sub}
              onDeleted={onCreatedOrUpdated}
            />
          ))
        ) : (
          <p className="text-sm text-muted-foreground">No subcategories found.</p>
        )}
      </div>

      {/* 2. Form to add a new one */}
      <div>
        <h4 className="font-medium mb-2">Add New Subcategory</h4>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(createAction)}
            className="flex items-start gap-2"
          >
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem className="flex-1">
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="New subcategory name"
                      disabled={isCreatePending}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={isCreatePending} size="icon">
              {isCreatePending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <PlusCircle className="h-4 w-4" />
              )}
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
}

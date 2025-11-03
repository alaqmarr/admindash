"use client";

import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Brand } from "@/app/prisma/client";
import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

import { brandSchema, updateBrandSchema } from "@/lib/schema";
import { createBrand, updateBrand } from "@/actions/brand-actions";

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
import { Loader2 } from "lucide-react";

type BrandFormProps = {
  initialData: Brand | null;
  onClose: () => void;
};

type BrandFormValues = z.infer<typeof brandSchema>;
type UpdateFormValues = z.infer<typeof updateBrandSchema>;

export function BrandForm({ initialData, onClose }: BrandFormProps) {
  const router = useRouter();
  const isEditMode = !!initialData;

  const form = useForm<BrandFormValues>({
    resolver: zodResolver(isEditMode ? updateBrandSchema : brandSchema),
    defaultValues: initialData || { name: "" },
  });

  // Updated useActionState syntax
  const [createState, createAction, isCreatePending] = useActionState(
    async (
      _state: { success: boolean; message: string },
      payload: BrandFormValues
    ) => createBrand(payload),
    { success: false, message: "" }
  );

  // Updated useActionState syntax
  const [updateState, updateAction, isUpdatePending] = useActionState(
    async (
      _state: { success: boolean; message: string },
      payload: UpdateFormValues
    ) => updateBrand(payload),
    { success: false, message: "" }
  );

  const isPending = isCreatePending || isUpdatePending;

  const onSubmit = (values: BrandFormValues) => {
    if (isEditMode) {
      updateAction({ ...values, id: initialData!.id } as UpdateFormValues);
    } else {
      createAction(values);
    }
  };

  useEffect(() => {
    const state = isEditMode ? updateState : createState;
    if (state.success) {
      toast.success(state.message);
      router.refresh();
      onClose();
    } else if (state.message) {
      toast.error(state.message);
    }
  }, [createState, updateState, isEditMode, router, onClose]);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 p-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Brand Name</FormLabel>
              <FormControl>
                <Input
                  disabled={isPending}
                  placeholder="Enter brand name"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isEditMode ? "Save Changes" : "Create Brand"}
          </Button>
        </div>
      </form>
    </Form>
  );
}


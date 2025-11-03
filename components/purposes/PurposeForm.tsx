"use client";

import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Subcategory } from "@/app/prisma/client";
import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Check, ChevronsUpDown, Loader2 } from "lucide-react";

import { purposeSchema, updatePurposeSchema } from "@/lib/schema";
import { createPurpose, updatePurpose } from "@/actions/purpose-actions";
import { cn } from "@/lib/utils";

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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { PurposeColumn } from "./PurposeColumns";

type PurposeFormProps = {
  initialData: PurposeColumn | null;
  allSubcategories: Subcategory[];
  onClose: () => void;
};

type PurposeFormValues = z.infer<typeof purposeSchema>;
type UpdateFormValues = z.infer<typeof updatePurposeSchema>;

export function PurposeForm({
  initialData,
  allSubcategories,
  onClose,
}: PurposeFormProps) {
  const router = useRouter();
  const isEditMode = !!initialData;

  const form = useForm<PurposeFormValues>({
    resolver: zodResolver(isEditMode ? updatePurposeSchema : purposeSchema),
    defaultValues: initialData
      ? {
          name: initialData.name,
          subcategoryIds: initialData.subcategories.map((sub) => sub.id),
        }
      : {
          name: "",
          subcategoryIds: [],
        },
  });

  // Updated useActionState syntax
  const [createState, createAction, isCreatePending] = useActionState(
    async (
      _state: { success: boolean; message: string },
      payload: PurposeFormValues
    ) => createPurpose(payload),
    { success: false, message: "" }
  );

  // Updated useActionState syntax
  const [updateState, updateAction, isUpdatePending] = useActionState(
    async (
      _state: { success: boolean; message: string },
      payload: UpdateFormValues
    ) => updatePurpose(payload),
    { success: false, message: "" }
  );

  const isPending = isCreatePending || isUpdatePending;

  const onSubmit = (values: PurposeFormValues) => {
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
        {/* Purpose Name */}
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Purpose Name</FormLabel>
              <FormControl>
                <Input
                  disabled={isPending}
                  placeholder="e.g., Residential"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Subcategory Multi-Select */}
        <FormField
          control={form.control}
          name="subcategoryIds"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Link to Subcategories</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant="outline"
                      role="combobox"
                      className={cn(
                        "w-full justify-between",
                        !field.value?.length && "text-muted-foreground"
                      )}
                    >
                      {field.value?.length > 0
                        ? `${field.value.length} subcategories selected`
                        : "Select subcategories"}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                  <Command>
                    <CommandInput placeholder="Search subcategories..." />
                    <CommandList>
                      <CommandEmpty>No subcategories found.</CommandEmpty>
                      <CommandGroup>
                        {allSubcategories.map((sub) => (
                          <CommandItem
                            value={sub.name}
                            key={sub.id}
                            onSelect={() => {
                              const currentIds = field.value || [];
                              const newIds = currentIds.includes(sub.id)
                                ? currentIds.filter((id) => id !== sub.id)
                                : [...currentIds, sub.id];
                              field.onChange(newIds);
                              form.setValue("subcategoryIds", newIds, {
                                shouldValidate: true,
                              });
                            }}
                          >
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4",
                                field.value?.includes(sub.id)
                                  ? "opacity-100"
                                  : "opacity-0"
                              )}
                            />
                            {sub.name}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Action Buttons */}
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
            {isEditMode ? "Save Changes" : "Create Purpose"}
          </Button>
        </div>
      </form>
    </Form>
  );
}


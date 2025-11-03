"use client";

import { useRouter } from "next/navigation";
import { CategoryColumn } from "./CategoryColumns";
import toast from "react-hot-toast";
import { Edit, MoreHorizontal, Trash, Package } from "lucide-react";
import { useTransition } from "react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { deleteCategory } from "@/actions/category-actions";
import { Loader2 } from "lucide-react";

interface CellActionProps {
  data: CategoryColumn;
  onEdit: (category: CategoryColumn) => void;
  onManageSubcategories: (category: CategoryColumn) => void;
}

export const CellAction: React.FC<CellActionProps> = ({
  data,
  onEdit,
  onManageSubcategories,
}) => {
  const router = useRouter();
  const [isDeletePending, startDeleteTransition] = useTransition();

  const onDelete = () => {
    if (
      !confirm(
        `Are you sure you want to delete "${data.name}"? This will also delete all ${data.subCategories.length} of its subcategories.`
      )
    ) {
      return;
    }

    startDeleteTransition(async () => {
      const result = await deleteCategory(data.id);
      if (result.success) {
        toast.success(result.message);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0">
          <span className="sr-only">Open menu</span>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Actions</DropdownMenuLabel>
        <DropdownMenuItem onClick={() => onEdit(data)}>
          <Edit className="mr-2 h-4 w-4" />
          Edit Category
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onManageSubcategories(data)}>
          <Package className="mr-2 h-4 w-4" />
          Manage Subcategories
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={onDelete}
          className="text-red-500"
          disabled={isDeletePending}
        >
          {isDeletePending ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Trash className="mr-2 h-4 w-4" />
          )}
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}


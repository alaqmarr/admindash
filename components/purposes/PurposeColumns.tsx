"use client";

import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Subcategory } from "@/app/prisma/client";

// This type is used to define the shape of our data
export type PurposeColumn = {
  id: string;
  name: string;
  productCount: number;
  subcategoryCount: number;
  subcategories: { id: string; name: string }[]; // For editing
  createdAt: string;
};

export const columns: ColumnDef<PurposeColumn>[] = [
  {
    accessorKey: "name",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => (
      <span className="font-medium">{row.original.name}</span>
    ),
  },
  {
    accessorKey: "subcategoryCount",
    header: "Subcategories Linked",
  },
  {
    accessorKey: "productCount",
    header: "Products Linked",
  },
  {
    accessorKey: "createdAt",
    header: "Date Added",
  },
  // "Actions" column will be added in PurposeTable
];


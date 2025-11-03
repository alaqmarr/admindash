"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Category, Subcategory } from "@/app/prisma/client";
import { ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";

// This is the data type we expect from the server
export type CategoryColumn = Category & {
  subCategories: Subcategory[];
  _count: {
    products: number;
  };
};

// These are *only* the data columns.
// The "Actions" column will be added in CategoryTable.tsx
export const columns: ColumnDef<CategoryColumn>[] = [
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
    cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
  },
  {
    accessorKey: "subCategories",
    header: "Subcategories",
    cell: ({ row }) => {
      const count = row.original.subCategories.length;
      return <span>{count}</span>;
    },
  },
  {
    accessorKey: "_count.products",
    header: "Products Linked",
    cell: ({ row }) => {
      const count = row.original._count.products;
      return <span>{count}</span>;
    },
  },
  {
    accessorKey: "createdAt",
    header: "Date Added",
    cell: ({ row }) => {
      return new Date(row.original.createdAt).toLocaleDateString();
    },
  },
];


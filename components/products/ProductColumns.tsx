"use client";

import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";

// This is the single source of truth for our product data on the client.
// It includes all fields needed for both the table and the edit form.
export type ProductColumn = {
  id: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  amount: number; // Formatted from Decimal
  stock: number;
  createdAt: string; // Formatted from Date
  
  // IDs for form
  brandId: string;
  categoryId: string;
  subcategoryId: string;
  purposeId: string;
  
  // Names for table display
  brandName: string;
  categoryName: string;
  subcategoryName: string;
  purposeName: string;
};

export const columns: ColumnDef<ProductColumn>[] = [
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
    accessorKey: "brandName", // Display the name
    header: "Brand",
  },
  {
    accessorKey: "categoryName", // Display the name
    header: "Category",
  },
  {
    accessorKey: "subcategoryName", // Display the name
    header: "Subcategory",
  },
  {
    accessorKey: "purposeName", // Display the name
    header: "Purpose",
  },
  {
    accessorKey: "amount",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Amount
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const formattedAmount = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
      }).format(row.original.amount);
      return <span>{formattedAmount}</span>;
    },
  },
  {
    accessorKey: "stock",
    header: "Stock",
  },
  {
    accessorKey: "createdAt",
    header: "Date Added",
    cell: ({ row }) => {
      return new Date(row.original.createdAt).toLocaleDateString();
    },
  },
  // "Actions" column is intentionally removed.
  // It is added in ProductTable.tsx to fix the TypeError.
];


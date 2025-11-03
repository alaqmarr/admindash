"use client";

import { ColumnDef } from "@tanstack/react-table";
import { ContactSubmission, ContactStatus } from "@/app/prisma/client";
import { ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, X } from "lucide-react";

// This is the data type for the row, which we created in the server component
export type EnquiryColumn = Pick<
  ContactSubmission,
  | "id"
  | "name"
  | "email"
  | "phone"
  | "subject"
  | "message"
  | "status"
  | "adminAutomatedEmail"
  | "clientAutomatedEmail"
  | "createdAt"
>;

export const columns: ColumnDef<EnquiryColumn>[] = [
  // STATUS
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.original.status;
      return (
        <Badge
          variant={status === "PENDING" ? "destructive" : "secondary"}
          className="capitalize"
        >
          {status.toLowerCase()}
        </Badge>
      );
    },
  },
  // NAME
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
  // EMAIL
  {
    accessorKey: "email",
    header: "Email",
    cell: ({ row }) => (
      <a href={`mailto:${row.original.email}`} className="hover:underline">
        {row.original.email}
      </a>
    ),
  },
  // SUBJECT
  {
    accessorKey: "subject",
    header: "Subject",
  },
  // DATE
  {
    accessorKey: "createdAt",
    header: "Date Received",
    cell: ({ row }) => {
      return new Date(row.original.createdAt).toLocaleDateString();
    },
  },
  // ADMIN EMAIL
  {
    accessorKey: "adminAutomatedEmail",
    header: "Admin Notified",
    cell: ({ row }) => {
      return row.original.adminAutomatedEmail ? (
        <Check className="h-4 w-4 text-green-500" />
      ) : (
        <X className="h-4 w-4 text-red-500" />
      );
    },
  },
  // CLIENT EMAIL
  {
    accessorKey: "clientAutomatedEmail",
    header: "Client Notified",
    cell: ({ row }) => {
      return row.original.clientAutomatedEmail ? (
        <Check className="h-4 w-4 text-green-500" />
      ) : (
        <X className="h-4 w-4 text-red-500" />
      );
    },
  },
  // Note: The "Actions" column will be added in the EnquiryTable component
];

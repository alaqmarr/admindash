"use client";

import { useState } from "react";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
} from "@tanstack/react-table";
import { Subcategory } from "@/app/prisma/client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { PlusCircle } from "lucide-react";

import { PurposeColumn, columns as purposeColumns } from "./PurposeColumns";
import { PurposeCellAction } from "./PurposeCellActions";
import { PurposeForm } from "./PurposeForm";

interface PurposeTableProps {
  data: PurposeColumn[];
  allSubcategories: Subcategory[]; // For the form
}

export function PurposeTable({ data, allSubcategories }: PurposeTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [activePurpose, setActivePurpose] = useState<PurposeColumn | null>(null);

  const handleOpenDrawer = (purpose: PurposeColumn | null) => {
    setActivePurpose(purpose);
    setIsDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
    setActivePurpose(null);
  };

  // Add the actions column
  const columns: ColumnDef<PurposeColumn>[] = [
    ...purposeColumns,
    {
      id: "actions",
      cell: ({ row }) => (
        <PurposeCellAction
          data={row.original}
          onEdit={() => handleOpenDrawer(row.original)}
        />
      ),
    },
  ];

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    state: {
      sorting,
    },
  });

  return (
    <div>
      {/* --- Add New Button --- */}
      <div className="flex justify-end mb-4">
        <Button onClick={() => handleOpenDrawer(null)}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add New Purpose
        </Button>
      </div>

      {/* --- Data Table --- */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No purposes found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* --- Pagination --- */}
      <div className="flex items-center justify-end space-x-2 py-4">
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          Next
        </Button>
      </div>

      {/* --- Create/Edit Drawer --- */}
      <Drawer open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>
              {activePurpose ? "Edit Purpose" : "Create New Purpose"}
            </DrawerTitle>
            <DrawerDescription>
              {activePurpose
                ? `Updating the purpose "${activePurpose.name}"`
                : "Add a new purpose and link it to subcategories."}
            </DrawerDescription>
          </DrawerHeader>
          <div className="px-4 pb-4">
            <PurposeForm
              initialData={activePurpose}
              allSubcategories={allSubcategories}
              onClose={handleCloseDrawer}
            />
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  );
}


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
import { Brand } from "@/app/prisma/client";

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

import { BrandColumn, columns as brandColumns } from "./BrandColumns";
import { BrandCellAction } from "./BrandCellActions";
import { BrandForm } from "./BrandForm";
import { PlusCircle } from "lucide-react";

interface BrandTableProps {
  data: BrandColumn[];
}

export function BrandTable({ data }: BrandTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [activeBrand, setActiveBrand] = useState<Brand | null>(null);

  const handleOpenDrawer = (brand: BrandColumn | null) => {
    setActiveBrand(brand as Brand | null);
    setIsDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
    setActiveBrand(null);
  };

  // Add the actions column
  const columns: ColumnDef<BrandColumn>[] = [
    ...brandColumns,
    {
      id: "actions",
      cell: ({ row }) => (
        <BrandCellAction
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
          Add New Brand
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
                  No brands found.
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
              {activeBrand ? "Edit Brand" : "Create New Brand"}
            </DrawerTitle>
            <DrawerDescription>
              {activeBrand
                ? `Updating the brand "${activeBrand.name}"`
                : "Add a new brand to your store."}
            </DrawerDescription>
          </DrawerHeader>
          <BrandForm
            initialData={activeBrand}
            onClose={handleCloseDrawer}
          />
        </DrawerContent>
      </Drawer>
    </div>
  );
}


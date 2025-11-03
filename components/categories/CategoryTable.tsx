"use client";

import { useState } from "react";
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PlusCircle } from "lucide-react";

import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
} from "@/components/ui/drawer";
import { ScrollArea } from "@/components/ui/scroll-area";
import { CategoryForm } from "./CategoryForm";
import { columns as dataColumns, CategoryColumn } from "./CategoryColumns";
import { CellAction } from "./CategoryCellAction";
import { ManageSubcategoriesDrawer } from "./ManageSubcategoriesDrawer";

interface CategoryTableProps {
  data: CategoryColumn[];
}

export function CategoryTable({ data }: CategoryTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

  // Drawer state
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<"create" | "edit" | "sub">(
    "create"
  );
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryColumn | null>(null);

  // --- Handlers for opening the drawer ---
  const handleOpenCreate = () => {
    setSelectedCategory(null);
    setDrawerMode("create");
    setIsDrawerOpen(true);
  };

  const handleOpenEdit = (category: CategoryColumn) => {
    setSelectedCategory(category);
    setDrawerMode("edit");
    setIsDrawerOpen(true);
  };

  const handleOpenSubcategories = (category: CategoryColumn) => {
    setSelectedCategory(category);
    setDrawerMode("sub");
    setIsDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
  };

  // --- Add the "Actions" column to the data columns ---
  const columns: ColumnDef<CategoryColumn>[] = [
    ...dataColumns, // The columns from CategoryColumns.tsx
    {
      id: "actions",
      cell: ({ row }) => (
        <CellAction
          data={row.original}
          onEdit={handleOpenEdit}
          onManageSubcategories={handleOpenSubcategories}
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
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    state: {
      sorting,
      columnFilters,
    },
  });

  // --- Determine Drawer Content ---
  const getDrawerContent = () => {
    // 1. Manage Subcategories Drawer
    if (drawerMode === "sub" && selectedCategory) {
      return (
        <div>
          <DrawerHeader>
            <DrawerTitle>
              Manage Subcategories for {selectedCategory.name}
            </DrawerTitle>
            <DrawerDescription>
              Add, edit, or delete subcategories.
            </DrawerDescription>
          </DrawerHeader>
          <ScrollArea className="h-auto max-h-[70vh]">
            <ManageSubcategoriesDrawer
              categoryId={selectedCategory.id}
              initialSubcategories={selectedCategory.subCategories}
            />
          </ScrollArea>
        </div>
      );
    }

    // 2. Create or Edit Category Drawer
    if (drawerMode === "create" || drawerMode === "edit") {
      return (
        <div>
          <DrawerHeader>
            <DrawerTitle>
              {drawerMode === "create" ? "Create New Category" : "Edit Category"}
            </DrawerTitle>
            <DrawerDescription>
              {drawerMode === "create"
                ? "Add a new category and its subcategories."
                : `You are editing "${selectedCategory?.name}".`}
            </DrawerDescription>
          </DrawerHeader>
          <div className="p-4">
            <ScrollArea className="h-auto max-h-[70vh]">
              <CategoryForm
                data={drawerMode === "edit" ? selectedCategory : null}
                onClose={handleCloseDrawer}
              />
            </ScrollArea>
          </div>
        </div>
      );
    }
    
    return null; // Fallback
  };

  return (
    <div>
      {/* 1. Header with Filter and "Add New" Button */}
      <div className="flex items-center justify-between py-4">
        <Input
          placeholder="Filter categories..."
          value={(table.getColumn("name")?.getFilterValue() as string) ?? ""}
          onChange={(event) =>
            table.getColumn("name")?.setFilterValue(event.target.value)
          }
          className="max-w-sm"
        />
        <Button onClick={handleOpenCreate}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add New
        </Button>
      </div>

      {/* 2. The Table */}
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
                  No categories found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* 3. Table Pagination */}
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

      {/* 4. The Drawer for Create/Edit/Manage */}
      <Drawer open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
        <DrawerContent>{getDrawerContent()}</DrawerContent>
      </Drawer>
    </div>
  );
}


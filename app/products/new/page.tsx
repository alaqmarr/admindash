import { db } from "@/lib/db";
import { ProductForm } from "@/components/products/ProductForm";
import { Brand, Category } from "@/app/prisma/client";

export default async function NewProductPage() {
  // Fetch dependencies needed for the form
  const [brands, categories] = await Promise.all([
    db.brand.findMany({ orderBy: { name: "asc" } }),
    db.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  const dependencies = {
    brands,
    categories,
  };

  return (
    <div className="flex-col">
      <div className="flex-1 space-y-4 p-8 pt-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold tracking-tight">Create Product</h1>
        </div>
        <div className="max-w-4xl">
          {/* Pass null as initialData to signify "create mode".
            Pass dependencies to enable dropdowns.
          */}
          <ProductForm
            initialData={null}
            dependencies={dependencies}
          />
        </div>
      </div>
    </div>
  );
}


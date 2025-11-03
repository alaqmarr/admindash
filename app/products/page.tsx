import { db } from "@/lib/db";
import { ProductTable } from "@/components/products/ProductTable";
import { ProductColumn } from "@/components/products/ProductColumns";
import { Brand, Category, Product } from "@/app/prisma/client";

// This is the full, type-safe data structure we'll pass to the client.
// It includes all IDs for the form and all names for the table.
type FullProductType = Product & {
  brand: Brand;
  category: Category;
  subcategory: { name: string };
  purpose: { name: string };
};

// This function fixes the `Decimal` error and prepares data for the client.
const formatProductsForClient = (
  products: FullProductType[]
): ProductColumn[] => {
  return products.map((product) => ({
    id: product.id,
    name: product.name,
    description: product.description || "",
    imageUrl: product.imageUrl || null,
    // Fix: Convert Decimal to number
    amount: product.amount ? Number(product.amount) : 0,
    stock: product.stock || 0,
    createdAt: product.createdAt.toISOString(),
    
    // Pass IDs for the form
    brandId: product.brandId,
    categoryId: product.categoryId,
    subcategoryId: product.subcategoryId,
    purposeId: product.purposeId,
    
    // Pass names for the table display
    brandName: product.brand.name,
    categoryName: product.category.name,
    subcategoryName: product.subcategory.name,
    purposeName: product.purpose.name,
  }));
};

export default async function ProductsPage() {
  // Fetch all data in parallel
  const [productsData, brands, categories] = await Promise.all([
    db.product.findMany({
      include: {
        brand: true,
        category: true,
        subcategory: true,
        purpose: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    db.brand.findMany({ orderBy: { name: "asc" } }),
    db.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  const formattedProducts = formatProductsForClient(
    productsData as FullProductType[]
  );

  // This is the data needed for the "Edit" and "Create" forms
  const formDependencies = {
    brands,
    categories,
  };

  return (
    <div className="flex-col">
      <div className="flex-1 space-y-4 p-8 pt-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold tracking-tight">
            Products ({formattedProducts.length})
          </h1>
        </div>
        <ProductTable
          data={formattedProducts}
          dependencies={formDependencies}
        />
      </div>
    </div>
  );
}


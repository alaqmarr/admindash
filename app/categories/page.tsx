import { db } from "@/lib/db";
import { CategoryTable } from "@/components/categories/CategoryTable";
import { CategoryColumn } from "@/components/categories/CategoryColumns";

export const revalidate = 0; // Force dynamic rendering

export default async function CategoriesPage() {
  const categories = await db.category.findMany({
    include: {
      subCategories: true, // Get all subcategories
      _count: {
        select: { products: true }, // Get the count of linked products
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  // Format the data for the client-side table
  const formattedData: CategoryColumn[] = categories.map((item) => ({
    ...item,
  }));

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Categories</h2>
      </div>
      <p className="text-muted-foreground">
        Manage your product categories and subcategories.
      </p>
      
      <CategoryTable data={formattedData} />
    </div>
  );
}


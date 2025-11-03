import { db } from "@/lib/db";
import { BrandForm } from "@/components/brands/BrandForm";
import { BrandColumn } from "@/components/brands/BrandColumns";
import { BrandTable } from "@/components/brands/BrandTable";

// Helper function to format data for the client component
const formatBrands = (brands: any[]): BrandColumn[] => {
  return brands.map((brand) => ({
    id: brand.id,
    name: brand.name,
    productCount: brand._count.products,
    createdAt: new Date(brand.createdAt).toLocaleDateString(),
  }));
};

export default async function BrandsPage() {
  const brands = await db.brand.findMany({
    include: {
      _count: {
        select: { products: true },
      },
    },
    orderBy: {
      name: "asc",
    },
  });

  const formattedData = formatBrands(brands);

  return (
    <div className="flex-1 space-y-4 p-4 pt-6 md:p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Brands</h1>
      </div>
      <BrandTable data={formattedData} />
    </div>
  );
}


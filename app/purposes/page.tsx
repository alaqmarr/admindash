import { db } from "@/lib/db";
import { PurposeTable } from "@/components/purposes/PurposeTable";
import { PurposeColumn } from "@/components/purposes/PurposeColumns";
import { Purpose } from "@/app/prisma/client";

// Define the shape of the data coming from the query
type PurposeWithRelations = Purpose & {
  subcategories: { id: string; name: string }[];
  _count: {
    products: number;
  };
};

// Helper function to format data for the client component
const formatPurposes = (purposes: PurposeWithRelations[]): PurposeColumn[] => {
  return purposes.map((purpose) => ({
    id: purpose.id,
    name: purpose.name,
    productCount: purpose._count.products,
    subcategoryCount: purpose.subcategories.length,
    // Pass the full subcategory objects for the form
    subcategories: purpose.subcategories,
    createdAt: new Date(purpose.createdAt).toLocaleDateString(),
  }));
};

export default async function PurposesPage() {
  // Fetch purposes and all related data
  const purposes = await db.purpose.findMany({
    include: {
      subcategories: {
        select: { id: true, name: true },
      },
      _count: {
        select: { products: true },
      },
    },
    orderBy: {
      name: "asc",
    },
  });

  // We also need to pass all available subcategories to the form
  const allSubcategories = await db.subcategory.findMany({
    orderBy: { name: "asc" },
  });

  const formattedData = formatPurposes(purposes);

  return (
    <div className="flex-1 space-y-4 p-4 pt-6 md:p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Purposes</h1>
      </div>
      <PurposeTable
        data={formattedData}
        allSubcategories={allSubcategories}
      />
    </div>
  );
}


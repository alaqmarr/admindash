import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { StatCard } from "@/components/dashboard/StatCard";
import {
  Package,
  Boxes,
  LayoutGrid,
  Mail,
  ArrowUpRight,
} from "lucide-react";

// This is the main server component for your dashboard
export default async function DashboardPage() {
  const { userId } = await auth();

  // If the user isn't logged in, middleware should redirect,
  // but this is an extra layer of security.
  if (!userId) {
    return redirect("/sign-in");
  }

  // --- Data Fetching ---
  // We fetch all stats in parallel for performance
  const [productCount, brandCount, categoryCount, submissionCount] =
    await Promise.all([
      db.product.count(),
      db.brand.count(),
      db.category.count(),
      db.contactSubmission.count({ where: { status: "PENDING" } }),
    ]);

  const stats = [
    {
      title: "Total Products",
      count: productCount,
      icon: Package,
    },
    {
      title: "Total Brands",
      count: brandCount,
      icon: Boxes,
    },
    {
      title: "Total Categories",
      count: categoryCount,
      icon: LayoutGrid,
    },
    {
      title: "Pending Messages",
      count: submissionCount,
      icon: Mail,
    },
  ];
  // ---------------------

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">

      {/* Main Content */}
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">

        {/* Page Content */}
        <main className="flex-1 gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">
          <div className="mb-6">
            <h1 className="text-3xl font-bold">Dashboard</h1>
            <p className="text-muted-foreground">
              Here's a quick overview of your store.
            </p>
          </div>

          {/* Responsive Stat Cards Grid */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => (
              <StatCard
                key={stat.title}
                title={stat.title}
                count={stat.count}
                Icon={stat.icon}
              />
            ))}
          </div>

          {/* Placeholder for future charts/tables */}
          <div className="mt-8">
            <h2 className="text-2xl font-semibold">Recent Activity</h2>
            <div className="mt-4 rounded-lg border bg-white p-6 shadow-sm">
              <p className="text-muted-foreground">
                (Placeholder for recent orders, new products, or a chart)
              </p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

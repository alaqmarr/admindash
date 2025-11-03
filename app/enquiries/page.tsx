import { db } from "@/lib/db";
import { EnquiryTable } from "@/components/enquiries/EnquiryTable";
import { EnquiryColumn } from "@/components/enquiries/EnquiryColumns";

/**
 * Server Component: Fetches all enquiries from the database
 */
export default async function EnquiriesPage() {
  const submissions = await db.contactSubmission.findMany({
    orderBy: {
      createdAt: "desc",
    },
  });

  // Format the data for the client component
  // This is where we safely convert dates, etc.
  const formattedData: EnquiryColumn[] = submissions.map((item) => ({
    id: item.id,
    name: item.name,
    email: item.email,
    phone: item.phone || "N/A",
    subject: item.subject,
    message: item.message,
    status: item.status,
    adminAutomatedEmail: item.adminAutomatedEmail,
    clientAutomatedEmail: item.clientAutomatedEmail,
    createdAt: item.createdAt,
  }));

  return (
    <div className="flex-1 space-y-4 p-4 pt-6 md:p-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Enquiries</h2>
          <p className="text-muted-foreground">
            Manage your contact form submissions.
          </p>
        </div>
      </div>
      <EnquiryTable data={formattedData} />
    </div>
  );
}

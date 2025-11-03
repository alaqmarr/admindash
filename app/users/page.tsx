import { clerkClient } from "@clerk/nextjs/server";
import { UserTable } from "@/components/users/UserTable";
import { UserColumn } from "@/components/users/UserColumns";

/**
 * Server Component: Fetches all users directly from Clerk
 */
export default async function UsersPage() {
  // We fetch from Clerk, the source of truth
  const clerk = await clerkClient();
  const userList = await clerk.users.getUserList({
    orderBy: "-created_at",
    limit: 50, // Adjust as needed
  });

  // Format the data for the client component
  const formattedData: UserColumn[] = userList.data.map((user:any) => ({
    id: user.id,
    firstName: user.firstName || "N/A",
    lastName: user.lastName || "",
    email: user.emailAddresses[0]?.emailAddress || "No Email",
    role: (user.publicMetadata?.role as string) || "user",
    createdAt: user.createdAt,
  }));

  return (
    <div className="flex-1 space-y-4 p-4 pt-6 md:p-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">User Management</h2>
          <p className="text-muted-foreground">
            Create and manage portal users.
          </p>
        </div>
      </div>
      <UserTable data={formattedData} />
    </div>
  );
}

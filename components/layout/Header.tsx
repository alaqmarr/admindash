import { auth } from "@clerk/nextjs/server";
import { UserButton } from "@clerk/nextjs";
import { MobileSidebar } from "./MobileSidebar"; // We still need this sheet component

export async function Header() {
  const { userId } = await auth();

  // Don't render the header on public pages (e.g., login)
  if (!userId) {
    return null;
  }

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6 sm:hidden">
      {/* Mobile Menu Trigger */}
      <MobileSidebar />
      
      {/* Breadcrumb or Page Title (can be added later) */}
      <div className="flex-1">
        {/* <h1 className="font-semibold text-lg">Dashboard</h1> */}
      </div>

      {/* User Button */}
      <div className="ml-auto">
        <UserButton afterSignOutUrl="/" />
      </div>
    </header>
  );
}


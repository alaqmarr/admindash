import { ClerkProvider } from "@clerk/nextjs";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast"; // For all our action notifications
import { Header } from "@/components/layout/Header"; // Import new Header
import { Footer } from "@/components/Footer"; // Import new Footer
import { Sidebar } from "@/components/layout/Sidebar"; // Import new Sidebar

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Admin Dashboard",
  description: "Manage your e-commerce store",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className={inter.className}>
          <Toaster position="top-center" />
          
          <div className="flex min-h-screen w-full flex-col bg-muted/40">
            {/* Desktop-only Sidebar (renders null if not logged in) */}
            <Sidebar />

            <div className="flex flex-col sm:pl-14">
              {/* Mobile-only Header (renders null if not logged in) */}
              <Header />

              {/* Main content area */}
              <main className="flex-1 gap-4 p-4 sm:px-6 sm:py-6 md:gap-8">
                {children}
              </main>

              {/* Footer */}
              <Footer />
            </div>
          </div>
          
        </body>
      </html>
    </ClerkProvider>
  );
}


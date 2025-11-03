"use client";

import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Box,
  ShoppingBag,
  Notebook,
  Shield,
  Home,
  Package,
  BookIcon,
  UsersIcon,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from "@/components/ui/tooltip";

// Define all dashboard routes
const routes = [
  {
    icon: Home,
    label: "Dashboard",
    href: "/",
  },
  {
    icon: BookIcon,
    label: "Documentations",
    href: "/documentation",
  },
  {
    icon: ShoppingBag,
    label: "Products",
    href: "/products",
  },
  {
    icon: Box,
    label: "Categories",
    href: "/categories",
  },
  {
    icon: Notebook,
    label: "Brands",
    href: "/brands",
  },
  {
    icon: UsersIcon,
    label: "Users",
    href: "/users",
  },
  {
    icon: Package,
    label: "Purposes",
    href: "/purposes",
  },
  {
    icon: Shield,
    label: "Enquiries",
    href: "/enquiries",
  },
];

export function SidebarRoutes({ isCollapsed }: { isCollapsed: boolean }) {
  const pathname = usePathname();

  return (
    <TooltipProvider>
      {routes.map((route) => (
        <Tooltip key={route.href} delayDuration={0}>
          <TooltipTrigger asChild>
            <Link
              href={route.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary",
                pathname === route.href && "bg-muted text-primary",
                isCollapsed && "h-9 w-9 justify-center p-0"
              )}
            >
              <route.icon className="h-5 w-5" />
              <span
                className={cn(
                  "truncate",
                  isCollapsed ? "sr-only" : "group-hover:opacity-100"
                )}
              >
                {route.label}
              </span>
            </Link>
          </TooltipTrigger>
          {isCollapsed && (
            <TooltipContent side="right">{route.label}</TooltipContent>
          )}
        </Tooltip>
      ))}
    </TooltipProvider>
  );
}


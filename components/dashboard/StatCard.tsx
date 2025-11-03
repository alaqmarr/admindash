import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  count: number;
  Icon: LucideIcon;
}

export function StatCard({ title, count, Icon }: StatCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{count}</div>
        {/* You could add a percentage change here later */}
        {/* <p className="text-xs text-muted-foreground">
          +10.1% from last month
        </p> */}
      </CardContent>
    </Card>
  );
}

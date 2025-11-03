"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AlertModal } from "@/components/ui/alert-modal";
import { Button } from "@/components/ui/button";
import {
  MoreHorizontal,
  Trash,
  CheckCheck,
  Eye,
} from "lucide-react";
import { EnquiryColumn } from "./EnquiryColumns";
import { deleteEnquiry, markEnquiryAsReplied } from "@/actions/enquiry-actions";

interface EnquiryCellActionProps {
  data: EnquiryColumn;
  onView: () => void; // Function to open the view drawer
}

export const EnquiryCellAction: React.FC<EnquiryCellActionProps> = ({
  data,
  onView,
}) => {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isAlertOpen, setIsAlertOpen] = useState(false);

  const onMarkAsReplied = () => {
    startTransition(async () => {
      const result = await markEnquiryAsReplied(data.id);
      if (result.success) {
        toast.success(result.message);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  };

  const onDelete = () => {
    startTransition(async () => {
      const result = await deleteEnquiry(data.id);
      if (result.success) {
        toast.success(result.message);
        router.refresh();
      } else {
        toast.error(result.message);
      }
      setIsAlertOpen(false);
    });
  };

  return (
    <>
      <AlertModal
        isOpen={isAlertOpen}
        onClose={() => setIsAlertOpen(false)}
        onConfirm={onDelete}
        loading={isPending}
      />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Actions</DropdownMenuLabel>
          <DropdownMenuItem onClick={onView}>
            <Eye className="mr-2 h-4 w-4" />
            View Message
          </DropdownMenuItem>
          {data.status === "PENDING" && (
            <DropdownMenuItem onClick={onMarkAsReplied} disabled={isPending}>
              <CheckCheck className="mr-2 h-4 w-4" />
              Mark as Replied
            </DropdownMenuItem>
          )}
          <DropdownMenuItem
            onClick={() => setIsAlertOpen(true)}
            className="text-red-500"
            disabled={isPending}
          >
            <Trash className="mr-2 h-4 w-4" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};

"use client";

import { useTransition } from "react";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerFooter,
  DrawerClose,
} from "@/components/ui/drawer";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { EnquiryColumn } from "./EnquiryColumns";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { markEnquiryAsReplied } from "@/actions/enquiry-actions";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

interface ViewEnquiryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  enquiry: EnquiryColumn | null;
}

export function ViewEnquiryDrawer({
  isOpen,
  onClose,
  enquiry,
}: ViewEnquiryDrawerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  if (!enquiry) return null;

  // Pre-fill the user's default email client
  const mailtoLink = `mailto:${enquiry.email}?subject=Re: ${encodeURIComponent(
    enquiry.subject
  )}`;

  const handleReplyClick = () => {
    // Optimistically mark as replied
    if (enquiry.status === "PENDING") {
      startTransition(async () => {
        const result = await markEnquiryAsReplied(enquiry.id);
        if (result.success) {
          toast.success("Enquiry marked as replied.");
          router.refresh();
        } else {
          toast.error(result.message);
        }
      });
    }
    // Open the user's email client
    window.location.href = mailtoLink;
  };

  return (
    <Drawer open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DrawerContent className="mx-auto max-w-2xl">
        <div className="max-h-[80vh] p-4">
          <DrawerHeader>
            <DrawerTitle className="text-2xl">View Enquiry</DrawerTitle>
            <DrawerDescription>
              From: {enquiry.name} ({enquiry.email})
            </DrawerDescription>
          </DrawerHeader>

          <ScrollArea className="h-full overflow-y-auto px-4">
            <div className="space-y-4 py-4">
              <div className="flex items-center space-x-4">
                <Badge
                  variant={
                    enquiry.status === "PENDING" ? "destructive" : "secondary"
                  }
                >
                  {enquiry.status}
                </Badge>
                <div className="text-sm text-muted-foreground">
                  Received: {new Date(enquiry.createdAt).toLocaleString()}
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <h4 className="font-semibold">Subject</h4>
                  <p>{enquiry.subject}</p>
                </div>
                <div>
                  <h4 className="font-semibold">Phone</h4>
                  <p>{enquiry.phone}</p>
                </div>
                <div className="space-y-1">
                  <h4 className="font-semibold">Auto-Notified</h4>
                  <p className="flex items-center text-xs">
                    Admin:{" "}
                    {enquiry.adminAutomatedEmail ? "Yes" : "No"}
                  </p>
                  <p className="flex items-center text-xs">
                    Client:{" "}
                    {enquiry.clientAutomatedEmail ? "Yes" : "No"}
                  </p>
                </div>
              </div>
              
              <Separator />

              <div>
                <h4 className="font-semibold">Message</h4>
                <p className="mt-2 whitespace-pre-wrap rounded-md border bg-muted p-4 text-sm">
                  {enquiry.message}
                </p>
              </div>
            </div>
          </ScrollArea>

          <DrawerFooter className="flex-row pt-4">
            <Button
              onClick={handleReplyClick}
              disabled={isPending}
              className="flex-1"
            >
              Reply (Marks as Replied)
            </Button>
            <DrawerClose asChild>
              <Button variant="outline" className="flex-1">
                Close
              </Button>
            </DrawerClose>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  );
}

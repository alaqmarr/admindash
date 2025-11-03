"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { PrismaClientKnownRequestError } from "@/app/prisma/runtime/library";

/**
 * Marks a specific enquiry as "REPLIED"
 */
export async function markEnquiryAsReplied(id: string) {
  const session = await auth();
  if (!session?.userId) {
    return { success: false, message: "Not authenticated" };
  }

  try {
    await db.contactSubmission.update({
      where: { id },
      data: { status: "REPLIED" },
    });

    revalidatePath("/enquiries");
    return { success: true, message: "Marked as replied" };
  } catch (error) {
    console.error("[ENQUIRY_MARK_REPLIED_ERROR]", error);
    return { success: false, message: "Something went wrong" };
  }
}

/**
 * Deletes an enquiry
 */
export async function deleteEnquiry(id: string) {
  const session = await auth();
  if (!session?.userId) {
    return { success: false, message: "Not authenticated" };
  }

  try {
    await db.contactSubmission.delete({
      where: { id },
    });

    revalidatePath("/enquiries");
    return { success: true, message: "Enquiry deleted" };
  } catch (error) {
    console.error("[ENQUIRY_DELETE_ERROR]", error);
    if (error instanceof PrismaClientKnownRequestError) {
      if (error.code === "P2025") { // Record not found
        return { success: false, message: "Enquiry not found." };
      }
    }
    return { success: false, message: "Something went wrong" };
  }
}

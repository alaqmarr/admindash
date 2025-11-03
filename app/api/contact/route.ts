import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import * as schemas from "@/lib/schema";
import { sendAdminEnquiryEmail, sendCustomerReplyEmail } from "@/lib/mail";

// This is the public POST handler for your contact form
export async function POST(req: Request) {
  let adminEmailSent = false;
  let clientEmailSent = false;
  let validatedData;

  try {
    const body = await req.json();
    const validatedFields = schemas.contactFormSchema.safeParse(body);

    if (!validatedFields.success) {
      return NextResponse.json(
        { success: false, message: "Invalid form data." },
        { status: 400 }
      );
    }

    validatedData = validatedFields.data;

    // --- 1. Attempt to send emails ---
    // We'll try to send them but won't stop if they fail.
    // The database will record the success/failure.
    try {
      // Use Promise.all to send both emails concurrently
      const [adminResult, clientResult] = await Promise.all([
        sendAdminEnquiryEmail(validatedData),
        sendCustomerReplyEmail(validatedData),
      ]);
      adminEmailSent = adminResult;
      clientEmailSent = clientResult;
    } catch (emailError) {
      console.error("Email sending block failed:", emailError);
      // Emails failed, but we continue to save the submission
    }

    // --- 2. Save submission to the database ---
    // This happens regardless of email success.
    await db.contactSubmission.create({
      data: {
        ...validatedData,
        phone: validatedData.phone || null, // Ensure optional fields are null if empty

        // Record the outcome of the email attempts
        adminAutomatedEmail: adminEmailSent,
        clientAutomatedEmail: clientEmailSent,
      },
    });

    // --- 3. Send success response ---
    return NextResponse.json(
      {
        success: true,
        message: "Enquiry submitted successfully!",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[CONTACT_API_ERROR]", error);

    // If something went wrong *after* validation (e.g., DB error),
    // we still try to save the submission if we have the data.
    // This is a "last-ditch" effort to not lose the customer's message.
    if (validatedData) {
      try {
        await db.contactSubmission.create({
          data: {
            ...validatedData,
            phone: validatedData.phone || null,
            adminAutomatedEmail: adminEmailSent, // Will be false
            clientAutomatedEmail: clientEmailSent, // Will be false
          },
        });
      } catch (dbError) {
        // At this point, we've failed to save, so just log it.
        console.error("[CONTACT_DB_FAILSAFE_ERROR]", dbError);
      }
    }

    return NextResponse.json(
      { success: false, message: "Internal server error." },
      { status: 500 }
    );
  }
}

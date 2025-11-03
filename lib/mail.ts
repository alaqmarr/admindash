import nodemailer from "nodemailer";
import * as schemas from "@/lib/schema"; // For type import
import { z } from "zod";

// Define the type for the form data
type ContactFormData = z.infer<typeof schemas.contactFormSchema>;

// Create the Nodemailer transport
// We'll use Gmail, but this is configurable for any service
const transport = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  // Require SSL/TLS
  requireTLS: true,
  auth: {
    user: process.env.NODE_MAILER_EMAIL,
    pass: process.env.NODE_MAILER_PASSWORD,
  },
});

/**
 * Sends the enquiry email to the admin.
 * @returns true if successful, false if not.
 */
export async function sendAdminEnquiryEmail({
  name,
  email,
  phone,
  subject,
  message,
}: ContactFormData): Promise<boolean> {
  const adminEmail = process.env.CONTACT_EMAIL;
  const senderEmail = process.env.NODE_MAILER_EMAIL;

  if (!adminEmail || !senderEmail) {
    console.error("Missing CONTACT_EMAIL or NODE_MAILER_EMAIL from .env");
    return false;
  }

  const mailOptions = {
    from: `Enquiry Form <${senderEmail}>`,
    to: adminEmail,
    subject: `New Contact Form Submission: ${subject}`,
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6;">
        <h2>New Enquiry</h2>
        <p>You have received a new submission from your website's contact form.</p>
        <hr>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
        <p><strong>Phone:</strong> ${phone || "Not provided"}</p>
        <p><strong>Subject:</strong> ${subject}</p>
        <p><strong>Message:</strong></p>
        <p style="white-space: pre-wrap; border-left: 4px solid #ccc; padding-left: 10px;">${message}</p>
      </div>
    `,
  };

  try {
    await transport.sendMail(mailOptions);
    return true; // Email sent successfully
  } catch (error) {
    console.error("Failed to send admin email:", error);
    return false; // Email failed to send
  }
}

/**
 * Sends an automated "Thank You" reply to the customer.
 * @returns true if successful, false if not.
 */
export async function sendCustomerReplyEmail({
  name,
  email,
}: ContactFormData): Promise<boolean> {
  const senderEmail = process.env.NODE_MAILER_EMAIL;

  if (!senderEmail) {
    console.error("Missing NODE_MAILER_EMAIL from .env");
    return false;
  }

  const mailOptions = {
    from: `Your Company Name <${senderEmail}>`,
    to: email, // Send to the customer
    subject: "We've received your enquiry",
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6;">
        <h2>Hi ${name},</h2>
        <p>Thank you for getting in touch!</p>
        <p>We've received your enquiry and a member of our team will get back to you as soon as possible.</p>
        <p>Best regards,<br>The Team</p>
      </div>
    `,
  };

  try {
    await transport.sendMail(mailOptions);
    return true; // Email sent successfully
  } catch (error) {
    console.error("Failed to send customer reply:", error);
    return false; // Email failed to send
  }
}

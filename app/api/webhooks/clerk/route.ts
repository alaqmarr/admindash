// in app/api/webhooks/clerk/route.ts
import { Webhook } from "svix";
import { headers } from "next/headers";
import { WebhookEvent } from "@clerk/nextjs/server";
import { db } from "@/lib/db"; // Your Prisma client

export async function POST(req: Request) {
  // You can find this in the Clerk Dashboard Webhooks settings
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;

  if (!WEBHOOK_SECRET) {
    throw new Error(
      "Please add CLERK_WEBHOOK_SECRET from Clerk Dashboard to .env"
    );
  }

  // Get the headers
  const headerPayload = await headers();
  const svix_id = headerPayload.get("svix-id");
  const svix_timestamp = headerPayload.get("svix-timestamp");
  const svix_signature = headerPayload.get("svix-signature");

  // If there are no headers, error out
  if (!svix_id || !svix_timestamp || !svix_signature) {
    return new Response("Error: Missing svix headers", {
      status: 400,
    });
  }

  // Get the body
  const payload = await req.json();
  const body = JSON.stringify(payload);

  // Create a new Svix instance with your secret.
  const wh = new Webhook(WEBHOOK_SECRET);

  let evt: WebhookEvent;

  // Verify the payload with the headers
  try {
    evt = wh.verify(body, {
      "svix-id": svix_id,
      "svix-timestamp": svix_timestamp,
      "svix-signature": svix_signature,
    }) as WebhookEvent;
  } catch (err) {
    console.error("Error verifying webhook:", err);
    return new Response("Error: Webhook verification failed", {
      status: 400,
    });
  }

  // Get the ID and type
  const { id } = evt.data;
  const eventType = evt.type;

  console.log(`Webhook with an ID of ${id} and type of ${eventType}`);

  // --- SYNC LOGIC ---
  // On "user.created", add the user to your Prisma database
  if (eventType === "user.created") {
    try {
      await db.user.create({
        data: {
          id: evt.data.id,
          email: evt.data.email_addresses[0].email_address,
          name: `${evt.data.first_name || ""} ${evt.data.last_name || ""}`,
          imageUrl: evt.data.image_url,
        },
      });
      return new Response("User created successfully", { status: 201 });
    } catch (err) {
      console.error("Error creating user in db:", err);
      return new Response("Error: Database operation failed", { status: 500 });
    }
  }

  // On "user.updated", update the user in your database
  if (eventType === "user.updated") {
    try {
      await db.user.update({
        where: { id: evt.data.id },
        data: {
          email: evt.data.email_addresses[0].email_address,
          name: `${evt.data.first_name || ""} ${evt.data.last_name || ""}`,
          imageUrl: evt.data.image_url,
        },
      });
      return new Response("User updated successfully", { status: 200 });
    } catch (err) {
      console.error("Error updating user in db:", err);
      return new Response("Error: Database operation failed", { status: 500 });
    }
  }

  // On "user.deleted", delete the user from your database
  if (eventType === "user.deleted") {
    try {
      await db.user.delete({
        where: { id: evt.data.id },
      });
      return new Response("User deleted successfully", { status: 200 });
    } catch (err) {
      console.error("Error deleting user in db:", err);
      return new Response("Error: Database operation failed", { status: 500 });
    }
  }

  return new Response("", { status: 200 });
}

# 🧭 Admin Dashboard & API Documentation

This document is divided into **two major sections**:

1. 🧑‍💼 **Admin Guide** – how to use and manage the portal.  
2. 🧠 **Developer Docs** – how the system is structured and how APIs work.

---

## 1. 🧑‍💼 Admin Guide

### 🔐 Authentication

Access is handled via **Clerk**.

- **Sign In / Sign Up:** Visit [`/sign-in`](./sign-in).
- **Profile & Security:** Click your user avatar → Manage profile, password, and MFA.

> 💡 Only verified Admin users can access dashboard routes.

---

### 🏠 Dashboard (`/`)

Your dashboard gives an instant overview:

- 📦 Total Products  
- 🗂️ Total Categories  
- 🏷️ Total Brands  
- 📩 Pending Enquiries  

All stats update in real-time as data changes.

---

### 📦 Products (`/products`)

Manage your entire catalog here.

#### ➕ Create
1. Click **Add New**.
2. Fill in details — Category → Subcategory → Purpose (cascading dropdowns).
3. Drag & drop a single image to upload via **Cloudinary**.
4. Click **Save**.

#### ✏️ Edit
From the product table:
- `Actions → Edit` → A drawer slides in for inline updates.

#### ❌ Delete
- `Actions → Delete` → Confirm removal.  
  Product is permanently deleted.

> ⚠️ To hide products temporarily, toggle them as **Archived** instead of deleting.

---

### 🗂️ Categories (`/categories`)

#### ➕ Add Category
- Click **Add New**, input name, and optionally add Subcategories inline.

#### ⚙️ Manage
- **Edit:** `Actions → Edit`
- **Manage Subcategories:** `Actions → Manage Subcategories`

---

### 🏷️ Brands (`/brands`)

#### ➕ Add
Click **Add New** → Enter brand name.

#### ✏️ Edit / ❌ Delete
- `Actions → Edit` → Rename brand.  
- `Actions → Delete` → Permanently remove.

> ⚠️ Brands linked to existing products **cannot be deleted**.

---

### 🎯 Purposes (`/purposes`)

#### ➕ Create
Provide a **name** and select **Subcategories** this purpose applies to.

#### ✏️ Edit
- `Actions → Edit` to rename or adjust Subcategories.

---

### 📩 Enquiries (`/enquiries`)

View messages submitted from the public contact form.

#### 🔍 View
- `Actions → View Message` → Opens drawer with full details.

#### ✉️ Reply
Inside drawer → **Reply** button:
- Marks enquiry as **REPLIED**.
- Opens default email client with prefilled recipient and subject.

---

## 2. 🧠 Developer Documentation

### ⚙️ Tech Stack Overview

| Layer | Technology |
|:------|:------------|
| Framework | **Next.js (App Router)** |
| Auth | **Clerk** |
| Database | **Neon (Serverless Postgres)** |
| ORM | **Prisma** |
| UI | **shadcn/ui**, **Tailwind CSS** |
| Uploads | **react-dropzone** + **Cloudinary** |
| Email | **Nodemailer** |
| Validation | **react-hook-form** + **zod** |
| State / Mutations | **useActionState** + Server Actions |

---

### 🔑 Environment Variables (`.env.local`)

```bash
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
CLERK_WEBHOOK_SECRET=

# Database
DATABASE_URL="prisma://..."

# Cloudinary
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=

# Nodemailer
CONTACT_EMAIL="admin@example.com"
NODE_MAILER_EMAIL="your-sender@gmail.com"
NODE_MAILER_PASSWORD="your-google-app-password"

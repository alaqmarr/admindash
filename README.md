# 🚀 Admin Dashboard Portal

A modern, server-centric admin dashboard built with cutting-edge technologies for managing e-commerce and business operations.

---

## 📋 Overview

This is a comprehensive admin interface that provides full control over your business backend, including:

- **Product Management** with image uploads and cascading filters
- **Category & Brand Management** with hierarchical organization
- **Enquiry System** with automated email notifications
- **User Management** with role-based access control
- **Real-time Dashboard** with quick stats and insights

---

## 🛠️ Tech Stack

| Category | Technology |
|----------|-----------|
| **Framework** | Next.js (App Router, v14+) |
| **Frontend** | React v19 (Server Components, useActionState/useTransition) |
| **Authentication** | Clerk |
| **Database** | Neon (Serverless Postgres) |
| **ORM** | Prisma with @prisma/adapter-neon |
| **UI Components** | shadcn/ui |
| **Form Management** | React Hook Form & Zod |
| **File Uploads** | Cloudinary & react-dropzone |
| **Email Service** | Nodemailer |
| **Deployment** | Vercel (recommended) |

---

## ✨ Features

### 🎛️ Core Functionality

- **Dashboard**: Main landing page with real-time statistics and insights
- **Authentication**: Fully managed by Clerk with pre-built login/register pages
- **Documentation**: Dynamic `/documentation` page rendered with react-markdown

### 📦 Product Management

- Full CRUD operations for products
- Image upload integration via Cloudinary
- 3-level cascading dropdowns: **Category → Subcategory → Purpose**
- Bulk operations and advanced filtering

### 🏷️ Category & Organization

- **Category Management**: Full CRUD with ability to create subcategories simultaneously
- **Subcategory Management**: Dedicated interface for managing subcategories
- **Brand Management**: Complete CRUD for product brands
- **Purpose Management**: Full CRUD with many-to-many relationships to subcategories

### 📧 Enquiry System

- **Public API** route for contact form submissions
- **Automated Notifications**: 
  - Email to admin on new enquiry
  - Automated confirmation reply to customer
- **Admin Interface**: View, manage, and reply to customer enquiries
- Full enquiry history and status tracking

### 👥 User Management

- **Admin-Only Access**: Create and delete users via Clerk Backend API
- **Role-Based Access Control**: Support for admin and user roles
- **Webhook Integration**: Automatic sync of Clerk users to local Prisma database
- Real-time user data synchronization

---

## 🚀 Getting Started

### Prerequisites

Before you begin, ensure you have:

- ✅ Node.js (v18 or later)
- ✅ Package manager (pnpm, npm, or yarn)
- ✅ [Clerk account](https://clerk.com)
- ✅ [Neon database](https://neon.tech) project
- ✅ [Cloudinary account](https://cloudinary.com)

---

### Installation

**1. Clone the repository:**

```bash
git clone <your-repo-url>
cd <your-repo-name>
```

**2. Install dependencies:**

```bash
npm install
```

---

### Environment Configuration

Create a `.env.local` file in the root directory and configure the following variables:

```bash
# ============================================
# 1. CLERK AUTHENTICATION
# ============================================
# Get these from your Clerk Dashboard
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
CLERK_WEBHOOK_SECRET=whsec_...

# Clerk App URLs (for redirection)
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/

# ============================================
# 2. NEON DATABASE
# ============================================
# Get from Neon Dashboard -> Connection Details -> Prisma
# IMPORTANT: Must be the pooled connection string
DATABASE_URL="prisma://your_user:your_password@your_host.serverless.neon.tech/your_db?pool_connection=true&sslmode=require"

# ============================================
# 3. CLOUDINARY (Image Uploads)
# ============================================
# Create an "unsigned" upload preset in Cloudinary settings
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME="your_cloud_name"
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET="your_upload_preset_name"

# ============================================
# 4. NODEMAILER (Email Service)
# ============================================
# Use a service like Brevo, SendGrid, or Gmail App Password
SMTP_HOST="smtp.example.com"
SMTP_PORT=587
SMTP_USER="your-email@example.com"
SMTP_PASSWORD="your-email-password"

# Admin email for receiving contact form notifications
CONTACT_EMAIL="admin@your-company.com"
```

---

### Database Setup

Push the Prisma schema to your Neon database to create all tables and relationships:

```bash
npx prisma db push
```

This will automatically create all the necessary tables based on your Prisma schema.

---

### Set Admin Permissions

The portal uses role-based access control. You must configure your account as an admin:

1. Go to your [Clerk Dashboard](https://dashboard.clerk.com)
2. Navigate to **Users** and find your account
3. Click on the **Metadata** tab
4. In the **Public Metadata** section, add:

```json
{
  "role": "admin"
}
```

5. Click **Save**

> **Note**: You may need to sign up in your app first before your user appears in the Clerk Dashboard.

---

### Run Development Server

You're all set! Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to see the application.

---

## 🔌 API Endpoints

### POST `/api/contact`

**Public endpoint** for submitting the "Contact Us" form.

**Request Body:**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "subject": "Question about pricing",
  "message": "Hello, I would like to know more...",
  "phone": "123-456-7890"
}
```

**Actions:**

- ✅ Validates data using Zod schema
- ✅ Sends notification email to `CONTACT_EMAIL`
- ✅ Sends automated confirmation reply to customer
- ✅ Saves submission to `ContactSubmission` table

---

### POST `/api/webhooks/clerk`

**Private endpoint** for receiving user webhooks from Clerk.

**Supported Events:**

| Event | Action |
|-------|--------|
| `user.created` | Creates a new user in the local Prisma `User` table |
| `user.updated` | Updates the corresponding user's details |
| `user.deleted` | Deletes the user from the local `User` table |

**Configuration:**

1. Go to Clerk Dashboard → Webhooks
2. Add endpoint: `https://your-domain.com/api/webhooks/clerk`
3. Subscribe to events: `user.created`, `user.updated`, `user.deleted`
4. Copy the webhook secret to `CLERK_WEBHOOK_SECRET` in `.env.local`

---

## 📚 Project Structure

```
├── app/
│   ├── (pages for dashboard)/          # Protected dashboard routes
│   ├── api/                  # API routes
│   │   ├── contact/          # Contact form endpoint
│   │   └── webhooks/clerk/   # Clerk webhook handler
│   ├── sign-in/              # Clerk sign-in page
│   ├── sign-up/              # Clerk sign-up page
│   └── documentation/        # Auto-generated docs page
├── components/
│   └── ui/                   # shadcn/ui components
├── lib/
│   ├── prisma.ts             # Prisma client instance
│   └── utils.ts              # Utility functions
├── prisma/
│   └── schema.prisma         # Database schema
└── public/                   # Static assets
```

---

## 🔒 Security Best Practices

- **Environment Variables**: Never commit `.env.local` to version control
- **Webhook Security**: Always validate webhook signatures from Clerk
- **Role-Based Access**: Protect admin routes with middleware
- **Database**: Use connection pooling for serverless environments
- **API Routes**: Implement rate limiting for public endpoints

---

## 🚢 Deployment

This application is optimized for deployment on **Vercel**:

1. Push your code to GitHub
2. Import project in [Vercel Dashboard](https://vercel.com)
3. Add all environment variables from `.env.local`
4. Deploy!

**Important**: Update your Clerk and webhook URLs to use your production domain.

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License.

---

## 💬 Support

For questions or issues:

- 📧 Email: support@your-company.com
- 🐛 GitHub Issues: [Create an issue](https://github.com/your-repo/issues)
- 📖 Documentation: [Read the docs](https://your-domain.com/documentation)

---

**Built with ❤️ using Next.js and modern web technologies**
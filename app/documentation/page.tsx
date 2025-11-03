"use client";

import { motion } from "framer-motion";
import { useEffect } from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function DocumentationPage() {
  useEffect(() => {
    document.title = "Portal Documentation | SurgeTech";
  }, []);

  const sections = [
    { id: "overview", title: "Overview" },
    { id: "stack", title: "Tech Stack" },
    { id: "architecture", title: "System Architecture" },
    { id: "features", title: "Key Features" },
    { id: "deployment", title: "Deployment" },
  ];

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-background to-muted/20 text-foreground">
      {/* Hero Section */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="px-8 py-20 text-center"
      >
        <h1 className="text-5xl font-extrabold tracking-tight">
          Portal Documentation
        </h1>
        <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
          Complete technical overview, architecture, and developer guide for the
          SurgeTech Portal.
        </p>
      </motion.section>

      {/* Table of Contents */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="max-w-4xl mx-auto px-6 mb-16"
      >
        <Card className="border-none shadow-sm bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-xl">Index</CardTitle>
            <CardDescription>
              Quick navigation through all major documentation sections.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="grid md:grid-cols-2 gap-2">
              {sections.map((s) => (
                <li key={s.id}>
                  <Button
                    variant="ghost"
                    className="justify-start w-full text-left"
                    onClick={() =>
                      document.getElementById(s.id)?.scrollIntoView({
                        behavior: "smooth",
                      })
                    }
                  >
                    → {s.title}
                  </Button>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </motion.div>

      {/* Content Sections */}
      <div className="max-w-4xl mx-auto px-6 pb-20 space-y-20">
        {/* Overview */}
        <motion.section
          id="overview"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className="space-y-4"
        >
          <h2 className="text-3xl font-semibold tracking-tight">Overview</h2>
          <Separator />
          <p className="text-muted-foreground leading-relaxed">
            The SurgeTech Portal serves as a unified control hub for internal
            tools, analytics, automation, and data workflows. It integrates
            modern frameworks and cloud-native technologies to ensure reliability,
            speed, and seamless scalability.
          </p>
        </motion.section>

        {/* Tech Stack */}
        <motion.section
          id="stack"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className="space-y-4"
        >
          <h2 className="text-3xl font-semibold tracking-tight">Tech Stack</h2>
          <Separator />
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-medium text-lg">Frontend</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li>⚡ <b>Next.js 16</b> – Server-first React framework</li>
                <li>🎨 <b>TailwindCSS</b> – Utility-first CSS for rapid UI</li>
                <li>🧩 <b>shadcn/ui</b> – Accessible UI components</li>
                <li>🎥 <b>Framer Motion</b> – Interactive animations</li>
                <li>📤 <b>React Dropzone</b> – File upload handling</li>
              </ul>
            </div>
            <div>
              <h3 className="font-medium text-lg">Backend</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li>🗃️ <b>Prisma</b> ORM – Type-safe DB queries</li>
                <li>💾 <b>Neon</b> – Serverless PostgreSQL storage</li>
                <li>☁️ <b>Cloudinary</b> – Media management & CDN</li>
                <li>🔐 <b>Clerk</b> – Authentication & user management</li>
                <li>⚛️ <b>React 19</b> – Modern concurrent rendering</li>
              </ul>
            </div>
          </div>
        </motion.section>

        {/* Architecture */}
        <motion.section
          id="architecture"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className="space-y-4"
        >
          <h2 className="text-3xl font-semibold tracking-tight">
            System Architecture
          </h2>
          <Separator />
          <p className="text-muted-foreground leading-relaxed">
            The architecture follows a <b>modular monolith</b> structure with
            isolated domain-driven modules for scalability. Server Actions are
            leveraged for data mutation with Prisma and NeonDB, while client-side
            interactivity is limited to essential views for performance
            consistency.
          </p>
          <ul className="list-disc list-inside text-muted-foreground">
            <li>Server-first rendering for SEO and TTI optimization.</li>
            <li>Cloudinary handles image optimization and delivery.</li>
            <li>Type-safe ORM layer ensures consistent schema mapping.</li>
            <li>Role-based access powered by Clerk sessions.</li>
          </ul>
        </motion.section>

        {/* Features */}
        <motion.section
          id="features"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className="space-y-4"
        >
          <h2 className="text-3xl font-semibold tracking-tight">
            Key Features
          </h2>
          <Separator />
          <ul className="grid md:grid-cols-2 gap-4 text-muted-foreground">
            <li>✅ Server Actions for secure mutations</li>
            <li>📊 Admin dashboard with analytics</li>
            <li>🧠 Smart form validation with Zod</li>
            <li>📁 File uploads integrated with Cloudinary</li>
            <li>⚙️ Dark mode & responsive design</li>
            <li>🔒 Auth with Clerk sessions & middleware</li>
            <li>📦 Modular folder structure (clean architecture)</li>
            <li>🚀 Deployed on Vercel + Neon cloud</li>
          </ul>
        </motion.section>

        {/* Deployment */}
        <motion.section
          id="deployment"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className="space-y-4"
        >
          <h2 className="text-3xl font-semibold tracking-tight">Deployment</h2>
          <Separator />
          <p className="text-muted-foreground leading-relaxed">
            The portal is hosted on <b>Vercel</b> with a continuous integration
            pipeline. Each commit triggers automatic builds, schema sync with
            NeonDB, and environment propagation via `.env` configurations.
          </p>
          <ul className="list-disc list-inside text-muted-foreground">
            <li>Environment variables managed with Vercel secrets</li>
            <li>Database migrations run via Prisma CLI</li>
            <li>Static assets stored on Cloudinary</li>
            <li>Monitoring and logs via Vercel Analytics</li>
          </ul>
        </motion.section>
      </div>
    </div>
  );
}

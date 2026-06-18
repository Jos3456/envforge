import { StackPreset } from "../types";

export const presets: StackPreset[] = [
  {
    name: "nextjs-supabase-stripe",
    description: "Next.js + Supabase (auth/db) + Stripe payments",
    providers: ["supabase", "stripe"]
  },
  {
    name: "ai-saas",
    description: "OpenAI + Resend (email) + Stripe",
    providers: ["openai", "resend", "stripe"]
  },
  {
    name: "clerk-neon",
    description: "Clerk auth + Neon serverless database",
    providers: ["clerk", "neon"]
  },
  {
    name: "image-upload",
    description: "Cloudinary image uploads with Supabase",
    providers: ["cloudinary", "supabase"]
  },
  {
    name: "fullstack-kit",
    description: "Clerk + Neon + Cloudinary + Stripe",
    providers: ["clerk", "neon", "cloudinary", "stripe"]
  }
];
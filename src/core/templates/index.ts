import { ProviderTemplate } from "../../types";
import supabase from "./providers/supabase";
import openai from "./providers/openai";
import stripe from "./providers/stripe";
import clerk from "./providers/clerk";
import neon from "./providers/neon";
import cloudinary from "./providers/cloudinary";
import resend from "./providers/resend";
import { loadCustomProviders } from "../customProviders";
import { loadRemoteProviders } from "../remoteRegistry";

const builtInProviders: Record<string, ProviderTemplate> = {
  supabase,
  openai,
  stripe,
  clerk,
  neon,
  cloudinary,
  resend,
};

function getMergedProviders(): Record<string, ProviderTemplate> {
  // Start with built‑ins
  const merged = { ...builtInProviders };

  // Remote providers override built‑ins
  const remote = loadRemoteProviders();
  for (const r of remote) {
    merged[r.name] = r;
  }

  // Custom providers override everything
  const custom = loadCustomProviders();
  for (const c of custom) {
    merged[c.name] = c;
  }

  return merged;
}

export function getTemplate(name: string): ProviderTemplate | undefined {
  return getMergedProviders()[name];
}

export function getAllTemplates(): ProviderTemplate[] {
  return Object.values(getMergedProviders());
}
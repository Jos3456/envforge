import { ProviderTemplate } from "../types";
import { readFileSync, writeFileSync, mkdirSync } from "fs";
import path from "path";
import os from "os";
import https from "https";

const REGISTRY_DIR = path.join(os.homedir(), ".envforge");
const REGISTRY_FILE = path.join(REGISTRY_DIR, "registry.json");

// Default registry URL (replace with your real one later)
const DEFAULT_REGISTRY_URL =
  "https://raw.githubusercontent.com/envforge/registry/main/providers.json";

function getConfigPath(): string {
  return path.join(os.homedir(), ".envforge", "config.json");
}

// Read the user‑set registry URL, or default
export function getRegistryUrl(): string {
  try {
    const config = JSON.parse(readFileSync(getConfigPath(), "utf-8"));
    return config.registryUrl || DEFAULT_REGISTRY_URL;
  } catch {
    return DEFAULT_REGISTRY_URL;
  }
}

// Save a new registry URL
export function setRegistryUrl(url: string): void {
  const configPath = getConfigPath();
  mkdirSync(path.dirname(configPath), { recursive: true });
  let config: any = {};
  try {
    config = JSON.parse(readFileSync(configPath, "utf-8"));
  } catch {}
  config.registryUrl = url;
  writeFileSync(configPath, JSON.stringify(config, null, 2));
}

// Fetch JSON from the registry URL
export function fetchRegistry(url: string): Promise<ProviderTemplate[]> {
  return new Promise((resolve, reject) => {
    https
      .get(url, (res) => {
        let data = "";
        res.on("data", (chunk) => (data += chunk));
        res.on("end", () => {
          try {
            const providers = JSON.parse(data);
            if (!Array.isArray(providers)) {
              reject(new Error("Registry response is not an array"));
            }
            resolve(providers as ProviderTemplate[]);
          } catch (err) {
            reject(err);
          }
        });
      })
      .on("error", reject);
  });
}

// Load cached remote providers
export function loadRemoteProviders(): ProviderTemplate[] {
  try {
    const raw = readFileSync(REGISTRY_FILE, "utf-8");
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

// Save remote providers to cache
export function saveRemoteProviders(providers: ProviderTemplate[]): void {
  mkdirSync(path.dirname(REGISTRY_FILE), { recursive: true });
  writeFileSync(REGISTRY_FILE, JSON.stringify(providers, null, 2));
}
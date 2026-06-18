import { ProviderTemplate } from "../types";
import { readFileSync } from "fs";
import path from "path";
import os from "os";

function findConfigFile(): string | null {
  const local = path.resolve(process.cwd(), ".envforge.json");
  const home = path.resolve(os.homedir(), ".envforge.json");
  
  try {
    readFileSync(local, "utf-8");
    return local;
  } catch {
    try {
      readFileSync(home, "utf-8");
      return home;
    } catch {
      return null;
    }
  }
}

export function loadCustomProviders(): ProviderTemplate[] {
  const configPath = findConfigFile();
  if (!configPath) return [];
  
  try {
    const raw = readFileSync(configPath, "utf-8");
    const config = JSON.parse(raw);
    if (Array.isArray(config.providers)) {
      return config.providers;
    }
  } catch {
    // ignore malformed config
  }
  return [];
}

export function saveCustomProviders(providers: ProviderTemplate[]): void {
  const configPath = path.resolve(process.cwd(), ".envforge.json");
  const config = { providers };
  const fs = require("fs");
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
}
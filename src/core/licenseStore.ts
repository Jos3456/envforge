import { readFileSync, writeFileSync, mkdirSync } from "fs";
import path from "path";
import os from "os";

const LICENSE_DIR = path.join(os.homedir(), ".envforge");
const LICENSE_FILE = path.join(LICENSE_DIR, "license.json");

export interface LicenseData {
  key: string;
  activatedAt: string;
  lastChecked: string;
}

export function readLicense(): LicenseData | null {
  try {
    const raw = readFileSync(LICENSE_FILE, "utf-8");
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function writeLicense(data: LicenseData): void {
  mkdirSync(path.dirname(LICENSE_FILE), { recursive: true });
  writeFileSync(LICENSE_FILE, JSON.stringify(data, null, 2));
}

export function isValidLicense(data: LicenseData): boolean {
  const lastChecked = new Date(data.lastChecked).getTime();
  const now = Date.now();
  const thirtyDays = 30 * 24 * 60 * 60 * 1000;
  return now - lastChecked < thirtyDays;
}
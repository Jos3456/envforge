import { Command } from "commander";
import chalk from "chalk";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";
import path from "path";
import os from "os";
import https from "https";

const LICENSE_DIR = path.join(os.homedir(), ".envforge");
const LICENSE_FILE = path.join(LICENSE_DIR, "license.json");

interface LicenseData {
  key: string;
  activatedAt: string;
  lastChecked: string;
}

function readLicense(): LicenseData | null {
  try {
    const raw = readFileSync(LICENSE_FILE, "utf-8");
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function writeLicense(data: LicenseData): void {
  mkdirSync(path.dirname(LICENSE_FILE), { recursive: true });
  writeFileSync(LICENSE_FILE, JSON.stringify(data, null, 2));
}

function isValidLicense(data: LicenseData): boolean {
  // Offline grace period: 30 days since last online check
  const lastChecked = new Date(data.lastChecked).getTime();
  const now = Date.now();
  const thirtyDays = 30 * 24 * 60 * 60 * 1000;
  return now - lastChecked < thirtyDays;
}

async function verifyKeyOnline(key: string): Promise<boolean> {
  const endpoint = "https://api.envforge.dev/verify"; // replace with your real endpoint later
  return new Promise((resolve) => {
    const req = https.get(`${endpoint}?key=${encodeURIComponent(key)}`, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        try {
          const json = JSON.parse(data);
          resolve(json.valid === true);
        } catch {
          resolve(false);
        }
      });
    });
    req.on("error", () => resolve(false));
    req.setTimeout(5000, () => {
      req.destroy();
      resolve(false);
    });
  });
}

export const license = new Command("license")
  .description("Manage your EnvForge Premium license");

license
  .command("activate")
  .description("Activate EnvForge Premium with a license key")
  .argument("<key>", "Your license key (e.g., ENVFORGE-XXXX-XXXX-XXXX)")
  .action(async (key: string) => {
    const normalized = key.trim().toUpperCase();
    if (!normalized.startsWith("ENVFORGE-")) {
      console.error(chalk.red("Invalid license key format. Expected format: ENVFORGE-XXXX-XXXX-XXXX"));
      process.exit(1);
    }

    const spinner = require("ora")("Verifying license...").start();
    const valid = await verifyKeyOnline(normalized);
    if (!valid) {
      spinner.fail("License key is invalid or expired.");
      process.exit(1);
    }

    const now = new Date().toISOString();
    const data: LicenseData = {
      key: normalized,
      activatedAt: now,
      lastChecked: now,
    };
    writeLicense(data);
    spinner.succeed("License activated successfully! Premium features unlocked.");
    console.log(chalk.green("Thank you for supporting EnvForge!"));
  });

license
  .command("status")
  .description("Show license status")
  .action(() => {
    const data = readLicense();
    if (!data) {
      console.log(chalk.yellow("No license found. Premium features are locked."));
      console.log("Get a license key at https://envforge.dev/buy");
      return;
    }

    if (isValidLicense(data)) {
      console.log(chalk.green(`License active (key: ${data.key})`));
      console.log(`Activated: ${data.activatedAt}`);
      console.log(`Last checked: ${data.lastChecked}`);
    } else {
      console.log(chalk.yellow(`License expired or offline too long. Last checked: ${data.lastChecked}`));
      console.log("Re-activate with: envforge license activate <key>");
    }
  });
import { Command } from "commander";
import chalk from "chalk";
import { readFileSync, readdirSync, statSync } from "fs";
import path from "path";
import { getAllTemplates } from "../../core/templates";
import { checkPremiumAccess } from "../../core/premium";

const IGNORED_DIRS = new Set([
  "node_modules", ".git", ".next", "dist", "build", ".env",
]);

function getSecretKeys(): string[] {
  const templates = getAllTemplates();
  const keys: string[] = [];
  for (const t of templates) {
    for (const v of t.variables) {
      if (v.secret) keys.push(v.key);
    }
  }
  return keys;
}

/** Basic server‑side detection – always free. */
function isServerFileBasic(filePath: string, content: string): boolean {
  if (
    filePath.endsWith(".server.ts") ||
    filePath.endsWith(".server.tsx") ||
    filePath.endsWith(".server.js") ||
    filePath.endsWith(".server.jsx")
  ) return true;
  if (
    content.includes("import 'server-only'") ||
    content.includes('import "server-only"')
  ) return true;
  if (filePath.includes("/api/") || filePath.includes("\\api\\")) return true;
  return false;
}

/** Framework‑aware server detection – premium. */
function isServerFilePremium(filePath: string, content: string, framework: string): boolean {
  // Always apply basic checks first
  if (isServerFileBasic(filePath, content)) return true;

  // "use client" means client‑side, definitely not server
  const lines = content.split("\n");
  const firstNonBlank = lines.find(l => l.trim() !== "");
  if (firstNonBlank?.trim().startsWith("'use client'") ||
      firstNonBlank?.trim().startsWith('"use client"')) {
    return false;
  }

  if (framework === "next") {
    const normalized = filePath.replace(/\\/g, "/");
    if (normalized.includes("/app/") || normalized.startsWith("app/")) {
      return true; // server component by default
    }
    // pages/ files are client unless API (already caught)
    return false;
  }
  // For other frameworks, basic detection is enough for now
  return false;
}

/** Scan a file for secret keys; returns warning strings. */
function scanFileContent(filePath: string, content: string, secretKeys: string[]): string[] {
  const warnings: string[] = [];
  for (const key of secretKeys) {
    if (content.includes(key)) {
      const usagePattern = new RegExp(
        `(process\\.env\\.${key}|import\\.meta\\.env\\.${key})\\b`,
        "m"
      );
      if (usagePattern.test(content)) {
        warnings.push(
          `${chalk.red("[EXPOSED]")} ${filePath} – ${key} used in client code (process.env)`
        );
      } else {
        warnings.push(
          `${chalk.yellow("[WARN]")} ${filePath} – ${key} appears (may not be a direct env reference)`
        );
      }
    }
  }
  return warnings;
}

function walkDir(
  dir: string,
  secretKeys: string[],
  warnings: string[],
  framework?: string
) {
  const entries = readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (IGNORED_DIRS.has(entry.name)) continue;

    if (entry.isDirectory()) {
      walkDir(fullPath, secretKeys, warnings, framework);
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (![".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"].includes(ext))
        continue;

      let content: string;
      try {
        content = readFileSync(fullPath, "utf-8");
      } catch {
        continue;
      }

      const isServer = framework
        ? isServerFilePremium(fullPath, content, framework)
        : isServerFileBasic(fullPath, content);

      if (!isServer) {
        warnings.push(...scanFileContent(fullPath, content, secretKeys));
      }
    }
  }
}

export const scan = new Command("scan")
  .description("Scan frontend code for accidentally exposed secret keys")
  .option("-d, --dir <directory>", "Target directory", process.cwd())
  .option("-q, --quiet", "Suppress output on success")
  .option("-f, --framework <name>", "Framework for smarter scanning (premium)")
  .action((options) => {
    // Premium gate – only if framework flag is explicitly used
    if (options.framework) {
      checkPremiumAccess();
    }

    const warnings: string[] = [];
    const secretKeys = getSecretKeys();

    if (secretKeys.length === 0) {
      if (!options.quiet) {
        console.log(chalk.yellow("No secret keys defined in templates. Nothing to scan."));
      }
      return;
    }

    const targetDir = path.resolve(options.dir);
    if (!options.quiet) {
      const frameworkMsg = options.framework
        ? ` (framework: ${options.framework})`
        : "";
      console.log(chalk.cyan(`Scanning ${targetDir} for exposed secret keys${frameworkMsg}...\n`));
    }

    walkDir(targetDir, secretKeys, warnings, options.framework);

    if (warnings.length === 0) {
      if (!options.quiet) {
        console.log(chalk.green("✓ No secret keys found in client‑side code."));
      }
    } else {
      console.log(
        chalk.bold(chalk.red(`Found ${warnings.length} potential exposure(s):\n`))
      );
      warnings.forEach(w => console.log(w));
      console.log(
        chalk.yellow(
          "\nMove these keys to server‑only files (API routes, server components, or files marked with 'server-only')."
        )
      );
      process.exit(1);
    }
  });
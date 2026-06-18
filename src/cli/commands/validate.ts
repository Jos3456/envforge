import { Command } from "commander";
import chalk from "chalk";
import { readFileSync } from "fs";
import path from "path";
import { getAllTemplates } from "../../core/templates";
import { ProviderTemplate } from "../../types";

export const validate = new Command("validate")
  .description("Check that all required environment variables are set")
  .option("-q, --quiet", "Suppress output on success")
  .action((options) => {
    // Declare allValid at the top
    let allValid = true;
    const envPath = path.resolve(process.cwd(), ".env");
    let content = "";
    try {
      content = readFileSync(envPath, "utf-8");
    } catch {
      console.error(
        chalk.red("No .env file found. Run `envforge init` first.")
      );
      process.exit(1);
    }

    // Parse .env
    const envVars: Record<string, string> = {};
    for (const line of content.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eqIndex = trimmed.indexOf("=");
      if (eqIndex === -1) continue;
      const key = trimmed.slice(0, eqIndex).trim();
      const value = trimmed.slice(eqIndex + 1).trim();
      envVars[key] = value;
    }

    const allTemplates = getAllTemplates();
    const usedProviders = allTemplates.filter((t: ProviderTemplate) =>
      t.variables.some((v) => v.key in envVars)
    );

    if (usedProviders.length === 0) {
      console.log(
        chalk.yellow(
          "No recognised provider variables found in .env."
        )
      );
      return;
    }

    for (const provider of usedProviders) {
      if (!options.quiet) {
        console.log(chalk.bold(`\n${provider.displayName}:`));
      }
      for (const v of provider.variables) {
        if (!v.required) continue;
        const value = envVars[v.key];
        if (!value || value === "") {
          if (!options.quiet) {
            console.log(chalk.red(`  ✖ ${v.key} – MISSING (required)`));
          }
          allValid = false;
        } else {
          if (!options.quiet) {
            console.log(chalk.green(`  ✔ ${v.key} – set`));
          }
        }
      }
    }

    if (!allValid) {
      console.log(chalk.red("\n✖ Some required variables are missing."));
      process.exit(1);
    } else if (!options.quiet) {
      console.log(chalk.green("\n✓ All required variables are set."));
    }
  });
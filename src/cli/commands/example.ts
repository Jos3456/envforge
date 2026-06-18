import { Command } from "commander";
import inquirer from "inquirer";
import chalk from "chalk";
import { writeFileSync } from "fs";
import path from "path";
import { getAllTemplates } from "../../core/templates";
import { ProviderTemplate } from "../../types";

export const example = new Command("example")
  .description("Generate a safe-to-commit .env.example file")
  .option("-p, --providers <names...>", "Specify providers instead of detecting from .env")
  .option("-o, --output <filename>", "Output file name", ".env.example")
  .action(async (options) => {
    const allTemplates = getAllTemplates();
    let selectedProviders: ProviderTemplate[] = [];

    // If providers specified, use them
    if (options.providers) {
      for (const name of options.providers) {
        const t = allTemplates.find(p => p.name === name);
        if (t) selectedProviders.push(t);
        else console.log(chalk.yellow(`Provider "${name}" not found, skipping.`));
      }
      if (selectedProviders.length === 0) {
        console.error(chalk.red("No valid providers specified."));
        process.exit(1);
      }
    } else {
      // Try to detect providers from existing .env
      try {
        const envPath = path.resolve(process.cwd(), ".env");
        const fs = require("fs");
        const content = fs.readFileSync(envPath, "utf-8");
        const envMap: Record<string, string> = {};
        for (const line of content.split("\n")) {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith("#")) continue;
          const eqIdx = trimmed.indexOf("=");
          if (eqIdx === -1) continue;
          const key = trimmed.slice(0, eqIdx).trim();
          envMap[key] = "";
        }
        selectedProviders = allTemplates.filter(t =>
          t.variables.some(v => v.key in envMap)
        );
      } catch {
        // No .env found – prompt to select providers
        console.log(chalk.yellow("No .env found. Select providers for the example file."));
        const choices = allTemplates.map(t => ({
          name: `${t.displayName} (${t.category})`,
          value: t.name,
          checked: false
        }));
        const answer = await inquirer.prompt([
          {
            type: "checkbox",
            message: "Select providers to include:",
            name: "providers",
            choices,
            validate: (input: string[]) => input.length > 0 || "Select at least one"
          }
        ]);
        selectedProviders = allTemplates.filter(t => answer.providers.includes(t.name));
      }
    }

    if (selectedProviders.length === 0) {
      console.log(chalk.yellow("No providers selected. Nothing to generate."));
      return;
    }

    // Build the .env.example content
    const lines: string[] = [
      "# .env.example",
      "# Copy this file to .env and fill in your actual values.",
      "# This file is safe to commit.\n"
    ];

    const seen = new Set<string>();
    for (const provider of selectedProviders) {
      lines.push(`# ${provider.displayName}`);
      for (const v of provider.variables) {
        if (seen.has(v.key)) continue;
        seen.add(v.key);
        if (v.description) {
          lines.push(`# ${v.description}${v.secret ? " (SECRET)" : ""}`);
        }
        if (v.example) {
          lines.push(`# Example: ${v.example}`);
        }
        // Use a placeholder value – never expose real keys
        lines.push(`${v.key}=your_${v.key.toLowerCase()}_here`);
        lines.push("");
      }
    }

    const outputFile = path.resolve(process.cwd(), options.output);
    writeFileSync(outputFile, lines.join("\n"));
    console.log(chalk.green(`.env.example created at ${outputFile}`));
  });
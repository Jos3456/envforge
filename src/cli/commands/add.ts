import { Command } from "commander";
import { readFileSync, writeFileSync } from "fs";
import path from "path";
import chalk from "chalk";
import { getTemplate } from "../../core/templates";
import { generateEnv } from "../../core/generator";


export const add = new Command("add")
  .description("Add a provider's variables to an existing .env file")
  .argument("<provider>", "Provider name (e.g., supabase)")
  .action(async (providerName: string) => {
    const template = getTemplate(providerName);
    if (!template) {
      console.error(chalk.red(`Provider "${providerName}" not found.`));
      // list available? (optional)
      process.exit(1);
    }
    // Now template is guaranteed defined
    const envPath = path.resolve(process.cwd(), ".env");
    let existing = "";
    try {
      existing = readFileSync(envPath, "utf-8");
    } catch {
      // file doesn't exist – start fresh
    }

    // Simple check: if any variable already exists, ask what to do
    const existingKeys = (existing.match(/^([A-Z_]+)=/gm) ?? [])
      .map((k: string) => k.replace("=", "").trim());

    const newVars = template.variables.filter(v => !existingKeys.includes(v.key));
    if (newVars.length === 0) {
      console.log(chalk.yellow("All variables from this provider are already present."));
      return;
    }

    // Ask user if they want to overwrite duplicates (for this simple version we just add new ones)
    const appendContent = generateEnv([providerName], {
      includeDescriptions: true,
      includeExamples: true
    });

    try {
      writeFileSync(envPath, existing.trimEnd() + "\n\n" + appendContent);
      console.log(chalk.green(`Added ${newVars.length} new variables from ${template.displayName}`));
    } catch (err) {
      console.error(chalk.red("Failed to update .env file"));
      process.exit(1);
    }
  });
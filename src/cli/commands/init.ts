import { Command } from "commander";
import inquirer from "inquirer";
import chalk from "chalk";
import ora from "ora";
import { getAllTemplates } from "../../core/templates";
import { generateEnv } from "../../core/generator";
import { writeFileSync } from "fs";
import path from "path";
import { interactiveFillEnv } from "../../core/interactiveFill";

export const init = new Command("init")
  .description("Create a new .env file by selecting providers")
  .option("-y, --yes", "Skip prompts and use all available providers")
  .option("-d, --descriptions", "Include descriptions in .env")
  .option("-e, --examples", "Include example values")
  .option("-f, --fill", "Interactively fill values after generation")
  .action(async (options) => {
    const templates = getAllTemplates();

    let selected: string[] = [];
    if (options.yes) {
      selected = templates.map(t => t.name);
    } else {
      const choices = templates.map(t => ({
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
          validate: (input: string[]) =>
            input.length > 0 || "Select at least one provider"
        }
      ]);
      selected = answer.providers;
    }

    const envContent = generateEnv(selected, {
      includeDescriptions: options.descriptions ?? true,
      includeExamples: options.examples ?? true
    });

    const filePath = path.resolve(process.cwd(), ".env");
    const spinner = ora("Writing .env file...").start();
    try {
      writeFileSync(filePath, envContent);
      spinner.succeed(chalk.green(`.env file created at ${filePath}`));
    } catch (err) {
      spinner.fail("Failed to write .env file");
      console.error(err);
      process.exit(1);
    }

      if (options.fill) {
      await interactiveFillEnv(false);
    }

    console.log(chalk.cyan("\nNext steps:"));
    console.log("  - Fill in your credentials");
    console.log("  - Run `envforge validate` to check completeness");
  });

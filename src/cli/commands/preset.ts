import { Command } from "commander";
import inquirer from "inquirer";
import chalk from "chalk";
import { presets } from "../../core/presets";
import { generateEnv } from "../../core/generator";
import { writeFileSync } from "fs";
import path from "path";
import { StackPreset } from "../../types";

export const preset = new Command("preset")
  .description("Generate .env from a popular stack preset")
  .action(async () => {
    const choices = presets.map((p: StackPreset) => ({
        name: `${p.name}: ${p.description}`,
        value: p
        }));

    const answer = await inquirer.prompt([
      {
        type: "list",
        name: "preset",
        message: "Choose a stack preset:",
        choices
      }
    ]);

    const selected = answer.preset;
    const envContent = generateEnv(selected.providers, {
      includeDescriptions: true,
      includeExamples: true
    });

    const filePath = path.resolve(process.cwd(), ".env");
    writeFileSync(filePath, envContent);
    console.log(chalk.green(`.env for "${selected.name}" created!`));
  });
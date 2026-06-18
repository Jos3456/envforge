import { Command } from "commander";
import chalk from "chalk";
import { readFileSync, writeFileSync } from "fs";
import path from "path";
import inquirer from "inquirer";
import { getAllTemplates } from "../../core/templates";
import { ProviderTemplate, EnvVariable } from "../../types";
import { interactiveFillEnv } from "../../core/interactiveFill";

export const fill = new Command("fill")
  .description("Interactively fill values for environment variables in .env")
  .option("-y, --yes", "Skip prompts and accept defaults")
  .action(async (options) => {
    await interactiveFillEnv(options.yes);
  });

export async function fillAction(autoYes: boolean = false) {
  // The logic inside the .action() callback
  // We'll move it into this function and call it from the command.
}
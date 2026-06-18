import inquirer from "inquirer";
import chalk from "chalk";
import { readFileSync, writeFileSync } from "fs";
import path from "path";
import { getAllTemplates } from "./templates";

// Define a minimal prompt question type to avoid relying on inquirer's namespace
interface PromptQuestion {
  type: string;
  name: string;
  message: string;
  default?: string;
  validate?: (input: string) => string | boolean;
}

export async function interactiveFillEnv(autoYes: boolean = false) {
  const envPath = path.resolve(process.cwd(), ".env");
  let content = "";
  try {
    content = readFileSync(envPath, "utf-8");
  } catch {
    console.error(chalk.red("No .env file found. Run `envforge init` first."));
    process.exit(1);
  }

  const lines = content.split("\n");
  const envMap: Record<string, string> = {};
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const value = trimmed.slice(eqIdx + 1).trim();
    envMap[key] = value;
  }

  const allTemplates = getAllTemplates();
  const usedProviders = allTemplates.filter(provider =>
    provider.variables.some(v => v.key in envMap)
  );

  if (usedProviders.length === 0) {
    console.log(chalk.yellow("No recognised provider variables. Nothing to fill."));
    return;
  }

  const prompts: PromptQuestion[] = [];
  for (const provider of usedProviders) {
    for (const v of provider.variables) {
      if (!(v.key in envMap)) continue;
      prompts.push({
        type: v.secret ? "password" : "input",
        name: v.key,
        message: `${v.key}${v.required ? " (required)" : " (optional)"}`,
        default: envMap[v.key] || "",
        validate: (input: string) => {
          if (v.required && (!input || input.trim() === "")) {
            return `${v.key} is required.`;
          }
          return true;
        },
      });
    }
  }

  if (autoYes || prompts.length === 0) {
    console.log(chalk.green("Skipping interactive fill."));
    return;
  }

  console.log(chalk.cyan("\nFill in the environment variable values:\n"));
  const answers = await inquirer.prompt(prompts);

  const updatedLines = lines.map(line => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) return line;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) return line;
    const key = trimmed.slice(0, eqIdx).trim();
    if (key in answers) {
      return `${key}=${answers[key]}`;
    }
    return line;
  });

  writeFileSync(envPath, updatedLines.join("\n"));
  console.log(chalk.green(`\n.env updated. Run \`envforge validate\` to verify.`));
}
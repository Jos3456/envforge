import { Command } from "commander";
import inquirer from "inquirer";
import chalk from "chalk";
import { loadCustomProviders, saveCustomProviders } from "../../core/customProviders";
import { ProviderTemplate, EnvVariable } from "../../types";

export const provider = new Command("provider")
  .description("Manage custom provider templates");

provider
  .command("add")
  .description("Add a new custom provider")
  .action(async () => {
    console.log(chalk.cyan("Create a custom provider template:\n"));

    const answers = await inquirer.prompt([
      {
        type: "input",
        name: "name",
        message: "Provider name (lowercase slug, e.g., my-api):",
        validate: (input: string) => input.trim() !== "" || "Name is required",
      },
      {
        type: "input",
        name: "displayName",
        message: "Display name (e.g., My Custom API):",
        validate: (input: string) => input.trim() !== "" || "Display name is required",
      },
      {
        type: "list",
        name: "category",
        message: "Category:",
        choices: ["database", "auth", "ai", "payments", "email", "storage", "other"],
      },
    ]);

    const variables: EnvVariable[] = [];
    let addAnother = true;
    while (addAnother) {
      const varAnswers = await inquirer.prompt([
        {
          type: "input",
          name: "key",
          message: "Variable key (e.g., MY_API_KEY):",
          validate: (input: string) => input.trim() !== "" || "Key is required",
        },
        {
          type: "input",
          name: "description",
          message: "Description:",
          default: "",
        },
        {
          type: "confirm",
          name: "required",
          message: "Required?",
          default: true,
        },
        {
          type: "confirm",
          name: "secret",
          message: "Secret (should not be exposed to client)?",
          default: true,
        },
        {
          type: "input",
          name: "example",
          message: "Example value (optional):",
          default: "",
        },
      ]);
      variables.push({
        key: varAnswers.key.toUpperCase(),
        description: varAnswers.description || undefined,
        required: varAnswers.required,
        secret: varAnswers.secret,
        example: varAnswers.example || undefined,
      });

      const more = await inquirer.prompt([
        {
          type: "confirm",
          name: "again",
          message: "Add another variable?",
          default: false,
        },
      ]);
      addAnother = more.again;
    }

    const newProvider: ProviderTemplate = {
      name: answers.name.toLowerCase(),
      displayName: answers.displayName,
      category: answers.category,
      variables,
    };

    const existing = loadCustomProviders();
    const updated = existing.filter(p => p.name !== newProvider.name);
    updated.push(newProvider);
    saveCustomProviders(updated);

    console.log(chalk.green(`\nCustom provider "${newProvider.name}" saved to .envforge.json`));
    console.log(chalk.yellow("You can now use it with: envforge add " + newProvider.name));
  });

provider
  .command("list")
  .description("List custom providers")
  .action(() => {
    const customs = loadCustomProviders();
    if (customs.length === 0) {
      console.log(chalk.yellow("No custom providers defined."));
      return;
    }
    console.log(chalk.bold("Custom providers:"));
    for (const p of customs) {
      console.log(`  ${p.name} – ${p.displayName} (${p.category})`);
    }
  });
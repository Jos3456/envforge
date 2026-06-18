import { Command } from "commander";
import chalk from "chalk";
import { getAllTemplates } from "../../core/templates";

export const list = new Command("list")
  .description("List all available provider templates")
  .action(() => {
    const templates = getAllTemplates();
    console.log(chalk.bold("Available provider templates:\n"));
    templates.forEach(t => {
      console.log(
        `${chalk.cyan(t.name.padEnd(20))} ${t.displayName} (${t.category})`
      );
    });
  });
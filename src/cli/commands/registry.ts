import { Command } from "commander";
import chalk from "chalk";
import ora from "ora";
import {
  getRegistryUrl,
  setRegistryUrl,
  fetchRegistry,
  loadRemoteProviders,
  saveRemoteProviders,
} from "../../core/remoteRegistry";

export const registry = new Command("registry")
  .description("Manage remote provider registry");

registry
  .command("update")
  .description("Fetch latest providers from the registry")
  .option("-u, --url <url>", "Override the registry URL")
  .action(async (options) => {
    const url = options.url || getRegistryUrl();
    const spinner = ora(`Fetching ${url}...`).start();
    try {
      const providers = await fetchRegistry(url);
      spinner.succeed(`Downloaded ${providers.length} provider(s).`);
      saveRemoteProviders(providers);
      console.log(chalk.green("Remote providers updated."));
    } catch (err) {
      spinner.fail("Failed to fetch registry.");
      console.error(chalk.red(String(err)));
      process.exit(1);
    }
  });

registry
  .command("list")
  .description("List installed remote providers")
  .action(() => {
    const remote = loadRemoteProviders();
    if (remote.length === 0) {
      console.log(chalk.yellow("No remote providers installed. Run `envforge registry update` first."));
      return;
    }
    console.log(chalk.bold("Installed remote providers:"));
    for (const p of remote) {
      console.log(`  ${p.name} – ${p.displayName} (${p.category})`);
    }
  });

registry
  .command("set-url")
  .description("Set the registry URL")
  .argument("<url>", "New registry URL")
  .action((url: string) => {
    setRegistryUrl(url);
    console.log(chalk.green(`Registry URL set to: ${url}`));
  });
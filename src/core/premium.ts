import chalk from "chalk";
import { readLicense, isValidLicense } from "./licenseStore";

export function checkPremiumAccess(): void {
  const license = readLicense();
  if (!license || !isValidLicense(license)) {
    console.error(
      chalk.red("This feature requires EnvForge Premium ($1 one-time).")
    );
    console.log("Get a key at https://envforge.dev/buy");
    console.log("Then run: envforge license activate <key>");
    process.exit(1);
  }
}
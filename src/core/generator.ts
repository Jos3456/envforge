import { ProviderTemplate, EnvVariable } from "../types";
import { getTemplate } from "./templates";

interface GeneratorOptions {
  includeDescriptions?: boolean;
  includeExamples?: boolean;
}

export function generateEnv(
  providerNames: string[],
  options: GeneratorOptions = {}
): string {
  const lines: string[] = [];
  const seen = new Set<string>();

  for (const name of providerNames) {
    const template = getTemplate(name);
    if (!template) continue;

    lines.push(`# ${template.displayName}`);
    for (const v of template.variables) {
      if (seen.has(v.key)) continue;
      seen.add(v.key);

      if (options.includeDescriptions) {
        lines.push(`# ${v.description}${v.secret ? " [SECRET]" : ""}`);
      }
      if (options.includeExamples && v.example) {
        lines.push(`# Example: ${v.example}`);
      }
      lines.push(`${v.key}=`);
      lines.push("");
    }
  }

  return lines.join("\n");
}
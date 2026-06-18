#!/usr/bin/env node
import { Command } from "commander";
import { init } from "./commands/init";
import { add } from "./commands/add";
import { list } from "./commands/list";
import { validate } from "./commands/validate";
import { preset } from "./commands/preset";
import { scan } from "./commands/scan";
import { fill } from "./commands/fill";
import { example } from "./commands/example";
import { provider} from "./commands/provider";
import {registry} from "./commands/registry";
import { hook } from "./commands/hook";


const program = new Command();

program
  .name("envforge")
  .description("Structured .env scaffolding for modern apps")
  .version("0.1.0");

program.addCommand(init);
program.addCommand(add);
program.addCommand(list);
program.addCommand(validate);
program.addCommand(preset);
program.addCommand(scan);
program.addCommand(fill);
program.addCommand(example);
program.addCommand(provider);
program.addCommand(registry);
program.addCommand(hook);

program.parse(process.argv);
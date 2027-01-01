import type { DDUIXDefinitions } from "@dduix/core";
import { DDUIXInternalCompiler } from "./compiler";
import type { DDUIXCompiledRootDefinition, DDUIXCompiledStyleDefinition } from "./definitions";

export class DDUIXCompiler {
  #parser = new DDUIXInternalCompiler();

  readonly compiledRoots: DDUIXCompiledRootDefinition[];
  readonly compiledStyles: DDUIXCompiledStyleDefinition[];

  constructor() {
    this.compiledRoots = this.#parser.compiledRoots;
    this.compiledStyles = this.#parser.compiledStyles;
  }

  compile(definitions: DDUIXDefinitions) {
    this.#parser.compile(definitions);
  }
}

export * from "./definitions";

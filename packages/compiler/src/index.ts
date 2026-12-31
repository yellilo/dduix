import type { DDUIXDefinitions } from "@dduix/core";
import { DDUIXInternalCompiler } from "./compiler";
import type { DDUIXCompiledRootDefinition, DDUIXCompiledStyleDefinition } from "./definitions";

export class DDUIXCompiler {
  #parser = new DDUIXInternalCompiler();

  get compiledRoots(): readonly DDUIXCompiledRootDefinition[] {
    return Object.freeze([...this.#parser.compiledRoots]);
  }
  get compiledStyles(): readonly DDUIXCompiledStyleDefinition[] {
    return Object.freeze([...this.#parser.compiledStyles]);
  }

  compileRoots(definitions: DDUIXDefinitions) {
    this.#parser.compileRoots(definitions);
  }

  compileStyles(definitions: DDUIXDefinitions) {
    this.#parser.compileStyles(definitions);
  }
}

export * from "./definitions";

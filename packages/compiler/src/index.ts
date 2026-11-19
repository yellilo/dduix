import type { DDUIXDefinitions } from "@dduix/core";
import { DDUIXInternalCompiler } from "./compiler";
import type { DDUIRoot, DDUIStyle } from "./ddui";

export class DDUIXCompiler {
  #parser = new DDUIXInternalCompiler();

  get compiledRoots(): readonly DDUIRoot[] {
    return Object.freeze([...this.#parser.compiledRoots]);
  }
  get compiledStyles(): readonly DDUIStyle[] {
    return Object.freeze([...this.#parser.compiledStyles]);
  }

  compileRoots(definitions: DDUIXDefinitions) {
    this.#parser.compileRoots(definitions);
  }

  compileStyles(definitions: DDUIXDefinitions) {
    this.#parser.compileStyles(definitions);
  }
}

export type { DDUIElement, DDUIRoot, DDUIStyle } from "./ddui";

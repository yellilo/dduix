import type { DDUIXInternalCompiler } from "../compiler";

export class DDUIXInternalSubcompiler {
  get definitions() {
    return this.compiler.definitions;
  }

  constructor(public compiler: DDUIXInternalCompiler) {}
}

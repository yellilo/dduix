import type { DDUIXNamespacedIdentifier, DDUIXSource } from "@dduix/core";

export abstract class DDUIXCompiledDefinition {
  constructor(
    public readonly identifier: DDUIXNamespacedIdentifier,
    public readonly data: object,
    public readonly source: DDUIXSource,
  ) {}
}

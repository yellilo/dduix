import type { DDUIXIdentifier } from "../identifiers";
import type { DDUIXSource } from "../source";

export abstract class DDUIXDefinition {
  documentation?: string;

  constructor(
    public readonly identifier: DDUIXIdentifier,
    public readonly source: DDUIXSource,
  ) {}
}

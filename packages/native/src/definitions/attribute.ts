import {
  DDUIXAttributeDefinition,
  DDUIXConstraint,
  DDUIXIdentifier,
  DDUIXSource,
  DDUIXValue,
} from "@dduix/core";

export class DDUIXNativeAttributeDefinition extends DDUIXAttributeDefinition {
  constructor(
    identifier: DDUIXIdentifier,
    constraint: DDUIXConstraint,
    isNullable: boolean,
    defaultValue: DDUIXValue | null,
  ) {
    super(identifier, constraint, isNullable, defaultValue, DDUIXSource.Internal);
  }

  /**
   * Converts a DDUIX attribute identifier to its native attribute name equivalent.
   * @returns A native attribute name e.g. "flexGrow"
   */
  public get nativeIdentifier() {
    return this.identifier.name.replace(/_([a-z])/g, upperCaseReplacer);
  }
}

const upperCaseReplacer = (match: string) => match[1].toUpperCase();

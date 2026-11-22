import {
  DDUIXAttributeDefinition,
  DDUIXComponentDefinition,
  DDUIXDecoratorDefinition,
  DDUIXDefinitions,
  DDUIXError,
  DDUIXNamespacedIdentifier,
  DDUIXPlaceholderType,
  DDUIXReservedNamespaceError,
  DDUIXRootDefinition,
  DDUIXStyleDefinition,
} from "@dduix/core";

import { resolveOptions, type DDUIXValidatorOptions, type ResolvedOptions } from "./options";
import { DDUIXInternalSubvalidators } from "./subvalidators";
import { markupHasPlaceholder } from "./utils";

export type MarkupContainerDefinition =
  | DDUIXRootDefinition
  | DDUIXComponentDefinition
  | DDUIXDecoratorDefinition;

export class DDUIXInternalValidator {
  subvalidators = new DDUIXInternalSubvalidators(this);

  options: ResolvedOptions;
  definitions: DDUIXDefinitions = new DDUIXDefinitions();
  readonly errors: DDUIXError[] = [];

  constructor(options?: DDUIXValidatorOptions) {
    this.options = resolveOptions(options);
  }

  validate(definitions: DDUIXDefinitions): boolean {
    this.definitions = definitions;
    this.errors.length = 0;

    for (const definition of this.definitions.components) {
      this.validateComponentDefinition(definition);
    }

    for (const definition of this.definitions.decorators) {
      this.validateDecoratorDefinition(definition);
    }

    for (const definition of this.definitions.roots) {
      this.validateRootDefinition(definition);
    }

    for (const definition of this.definitions.styles) {
      this.validateStyleDefinition(definition);
    }

    return this.errors.length === 0;
  }

  /** Checks that `identifier` does not make use of a reserved namespace. */
  validateNamespacedIdentifier(identifier: DDUIXNamespacedIdentifier): boolean {
    const { namespace, source } = identifier;
    const isNamespaceReserved = this.options.reservedNamespaces.includes(namespace);

    if (isNamespaceReserved) {
      this.raise(
        new DDUIXReservedNamespaceError(
          `Identifier "${identifier}" makes use of a reserved namespace "${namespace}"`,
          source,
        ),
      );
    }

    return !isNamespaceReserved;
  }

  validateComponentDefinition(definition: DDUIXComponentDefinition): boolean {
    const validIdentifier = this.validateNamespacedIdentifier(definition.identifier);
    const validAttributes = definition.attributes.values.every(definition =>
      this.validateComponentAttributeDefinition(definition),
    );
    const validMarkup = this.subvalidators.markup.validateMarkup(definition);

    return validIdentifier && validAttributes && validMarkup;
  }

  validateComponentAttributeDefinition(definition: DDUIXAttributeDefinition): boolean {
    const { constraint, defaultValue } = definition;

    if (defaultValue === null) return true;

    return this.subvalidators.markup.validateAttributeValue(constraint, defaultValue);
  }

  validateDecoratorDefinition(definition: DDUIXDecoratorDefinition): boolean {
    const validIdentifier = this.validateNamespacedIdentifier(definition.identifier);
    const validMarkup = this.subvalidators.markup.validateMarkup(definition);

    const hasTargetPlaceholder = markupHasPlaceholder(
      definition.markup,
      DDUIXPlaceholderType.DecoratorTarget,
    );

    if (!hasTargetPlaceholder) {
      this.raise(
        new DDUIXError(
          "Decorator markup does not contain a target placeholder",
          definition.identifier.source,
        ),
      );
    }

    return validIdentifier && validMarkup && hasTargetPlaceholder;
  }

  validateRootDefinition(definition: DDUIXRootDefinition): boolean {
    return (
      this.validateNamespacedIdentifier(definition.identifier) &&
      this.subvalidators.markup.validateMarkup(definition)
    );
  }

  validateStyleDefinition(definition: DDUIXStyleDefinition): boolean {
    const validIdentifier = this.validateNamespacedIdentifier(definition.identifier);

    const validInheritance =
      this.subvalidators.styling.validateStyleDefinitionInheritance(definition);

    const validDeclarations = this.subvalidators.styling.validateStyleDeclarations(definition);

    const isComplete =
      definition.isAbstract ||
      this.subvalidators.styling.validateStyleDefinitionComplete(definition);

    return validIdentifier && validInheritance && validDeclarations && isComplete;
  }

  raise(error: DDUIXError) {
    this.errors.push(error);
  }
}

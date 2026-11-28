import {
  DDUIXAtomicStylePropertyDefinition,
  DDUIXColorShorthandStyleProperty,
  DDUIXColorStylePropertyDefinition,
  DDUIXCycleError,
  DDUIXError,
  DDUIXIdentifierSet,
  DDUIXLonghandStyleProperty,
  DDUIXMissingStylePropertyError,
  DDUIXNamespacedIdentifier,
  DDUIXReferenceError,
  DDUIXShorthandStyleProperty,
  DDUIXStyleDeclaration,
  DDUIXStyleDefinition,
  DDUIXTypeError,
  DDUIXUnknownStylePropertyError,
  DDUIXUnknownStylePropertyParameterError,
  DDUIXUnsupportedStylingError,
  type DDUIXStylePropertyDefinition,
} from "@dduix/core";
import { nativeComponentDefinitions } from "@dduix/native";

import { DDUIXInternalSubvalidator } from "./base";

export class DDUIXInternalStylingSubvalidator extends DDUIXInternalSubvalidator {
  //#region Style Definitions

  validateStyleDefinitionInheritance(definition: DDUIXStyleDefinition): boolean {
    if (!definition.base) return true;

    const baseDefinition = this.definitions.styles.get(definition.base);
    if (!baseDefinition) {
      this.raise(
        new DDUIXReferenceError(
          `Style definition with identifier "${definition.base}" does not exist`,
          definition.base.source,
        ),
      );
      return false;
    }

    const visited = new DDUIXIdentifierSet<DDUIXNamespacedIdentifier>();

    for (const { identifier } of definition.getInheritanceIterator(this.definitions.styles, true)) {
      if (!visited.has(identifier)) {
        visited.add(identifier);
        continue;
      }

      this.raise(
        new DDUIXCycleError(
          `Style definition inheritance chain contains an infinite cycle: ${[...visited, identifier].reverse().join(" → ")}`,
          definition.base.source,
        ),
      );
      return false;
    }

    return true;
  }

  //#endregion

  //#region Style Declarations

  validateStyleDeclarations(definition: DDUIXStyleDefinition): boolean {
    let valid = true;

    for (const declaration of definition.declarations) {
      if (!this.validateStyleDeclaration(declaration)) valid = false;
    }

    return valid;
  }

  validateStyleDeclaration(declaration: DDUIXStyleDeclaration) {
    const componentDefinition = nativeComponentDefinitions.get(declaration.component);
    if (!componentDefinition) {
      this.raise(
        new DDUIXUnsupportedStylingError(
          "Styling is only supported for select native components",
          declaration.component.source,
        ),
      );
      return false;
    }

    const propertyDefinitions = componentDefinition.styleProperties;
    if (propertyDefinitions.size === 0) {
      this.raise(
        new DDUIXUnsupportedStylingError(
          `Styling is not supported for the ${declaration.component} component`,
          declaration.component.source,
        ),
      );
      return false;
    }

    let propertiesValid = true;

    for (const property of declaration.properties) {
      const propertyDefinition = propertyDefinitions.get(property.identifier);
      if (!propertyDefinition) {
        this.raise(
          new DDUIXUnknownStylePropertyError(
            `Style property "${property.identifier}" does not exist for component "${declaration.component}"`,
            property.identifier.source,
          ),
        );
        propertiesValid = false;
        continue;
      }

      if (!this.validateStyleProperty(propertyDefinition, property)) {
        propertiesValid = false;
      }
    }

    return propertiesValid;
  }

  //#endregion

  //#region Style Properties

  validateStyleProperty(
    definition: DDUIXStylePropertyDefinition,
    property: DDUIXShorthandStyleProperty | DDUIXLonghandStyleProperty,
  ) {
    if (property instanceof DDUIXShorthandStyleProperty) {
      return this.validateShorthandStyleProperty(definition, property);
    }

    return this.validateLonghandStyleProperty(definition, property);
  }

  validateShorthandStyleProperty(
    definition: DDUIXStylePropertyDefinition,
    property: DDUIXShorthandStyleProperty,
  ) {
    if (property instanceof DDUIXColorShorthandStyleProperty) {
      return this.validateColorShorthandStyleProperty(definition, property);
    }

    let valid = true;

    const parameterCount = property.parameters.length;
    const shorthand = definition.getShorthand(parameterCount);
    if (!shorthand) {
      this.raise(
        new DDUIXTypeError(
          `No shorthand of style property "${property.identifier}" expects ${parameterCount} parameters`,
          property.identifier.source,
        ),
      );
      valid = false;
    }

    for (const parameter of property.parameters) {
      try {
        parameter.satisfies(definition.constraint, true);
      } catch (e) {
        if (e instanceof DDUIXError) {
          this.raise(e);
          valid = false;
        }
      }
    }

    return valid;
  }

  validateColorShorthandStyleProperty(
    propertyDefinition: DDUIXStylePropertyDefinition,
    property: DDUIXColorShorthandStyleProperty,
  ) {
    if (propertyDefinition instanceof DDUIXColorStylePropertyDefinition) {
      if (!propertyDefinition.hasAlpha && property.color.alpha !== undefined) {
        this.raise(
          new DDUIXTypeError(
            `Style property "${property.identifier}" does not accept colors with an alpha channel`,
            property.color.source,
          ),
        );
        return false;
      }

      return true;
    }

    this.raise(
      new DDUIXTypeError(
        `Style property "${property.identifier}" does not accept color values`,
        property.color.source,
      ),
    );
    return false;
  }

  validateLonghandStyleProperty(
    definition: DDUIXStylePropertyDefinition,
    property: DDUIXLonghandStyleProperty,
  ) {
    if (definition instanceof DDUIXAtomicStylePropertyDefinition) {
      this.raise(
        new DDUIXTypeError(
          `Style property "${definition.identifier}" is atomic so must be defined using shorthand syntax`,
          property.source,
        ),
      );
      return false;
    }

    let valid = true;

    for (const parameter of property.parameters) {
      const parameterExists =
        definition.parameters.has(parameter.identifier) ||
        definition.aliases.has(parameter.identifier);

      if (!parameterExists) {
        this.raise(
          new DDUIXUnknownStylePropertyParameterError(
            `Parameter "${parameter.identifier}" does not exist for style property "${definition.identifier}"`,
            parameter.identifier.source,
          ),
        );
        valid = false;
        continue;
      }

      try {
        parameter.value.satisfies(definition.constraint, true);
      } catch (e) {
        if (e instanceof DDUIXError) {
          this.raise(e);
          valid = false;
        }
      }
    }

    return valid;
  }

  //#endregion

  //#region Completeness

  validateStyleDefinitionComplete(definition: DDUIXStyleDefinition): boolean {
    let complete = true;

    const flattenedDeclarationIdentifiers = definition.getDeclarationIdentifiers(
      this.definitions.styles,
    );
    for (const declarationIdentifier of flattenedDeclarationIdentifiers) {
      const declarationComplete = this.validateStyleDeclarationComplete(
        definition,
        declarationIdentifier,
      );
      if (!declarationComplete) complete = false;
    }

    return complete;
  }

  validateStyleDeclarationComplete(
    definition: DDUIXStyleDefinition,
    declarationIdentifier: DDUIXNamespacedIdentifier,
  ): boolean {
    let complete = true;

    const propertyDefinitions =
      nativeComponentDefinitions.get(declarationIdentifier)?.styleProperties;
    if (!propertyDefinitions) return complete;

    const flattenedPropertyIdentifiers = definition.getDeclarationPropertyIdentifiers(
      this.definitions.styles,
      declarationIdentifier,
    );

    for (const propertyDefinition of propertyDefinitions) {
      const hasProperty = flattenedPropertyIdentifiers.has(propertyDefinition.identifier);

      if (hasProperty) {
        const propertyComplete = this.validateStylePropertyComplete(
          definition,
          declarationIdentifier,
          propertyDefinition,
        );
        if (!propertyComplete) complete = false;
      } else if (!propertyDefinition.isOptional) {
        complete = false;

        const localDeclaration = definition.getDeclaration(declarationIdentifier);
        if (localDeclaration) {
          this.raise(
            new DDUIXMissingStylePropertyError(
              `Style declaration is missing required property "${propertyDefinition.identifier}"`,
              localDeclaration.component.source,
            ),
          );
          continue;
        }

        this.raise(
          new DDUIXMissingStylePropertyError(
            `Inherited style declaration for component "${declarationIdentifier}" is missing required property "${propertyDefinition.identifier}"`,
            definition.identifier.source,
          ),
        );
      }
    }

    return complete;
  }

  validateStylePropertyComplete(
    definition: DDUIXStyleDefinition,
    declarationIdentifier: DDUIXNamespacedIdentifier,
    propertyDefinition: DDUIXStylePropertyDefinition,
  ): boolean {
    const propertyIdentifier = propertyDefinition.identifier;

    let complete = true;

    const flattenedParameterNames = this.getFlattenedStylePropertyParameterNames(
      definition,
      declarationIdentifier,
      propertyDefinition,
    );

    for (const parameterDefinition of propertyDefinition.parameters) {
      const parameterIdentifier = parameterDefinition.identifier;

      if (
        parameterDefinition.isOptional ||
        flattenedParameterNames.has(parameterIdentifier.toString())
      ) {
        continue;
      }

      complete = false;

      const localProperty = definition.getDeclarationProperty(
        declarationIdentifier,
        propertyIdentifier,
      );
      if (localProperty) {
        this.raise(
          new DDUIXMissingStylePropertyError(
            `Style property is missing required parameter "${parameterIdentifier}"`,
            localProperty.identifier.source,
          ),
        );
        continue;
      }

      const localDeclaration = definition.getDeclaration(declarationIdentifier);
      if (localDeclaration) {
        this.raise(
          new DDUIXMissingStylePropertyError(
            `Inherited style property "${propertyIdentifier}" is missing required parameter "${parameterIdentifier}"`,
            localDeclaration.component.source,
          ),
        );
        continue;
      }

      this.raise(
        new DDUIXMissingStylePropertyError(
          `Inherited style property "${propertyIdentifier}" for component "${declarationIdentifier}" is missing required parameter "${parameterDefinition.identifier}"`,
          definition.identifier.source,
        ),
      );
    }

    return complete;
  }

  //#endregion

  //#region Flattening

  getFlattenedStylePropertyParameterNames(
    styleDefinition: DDUIXStyleDefinition,
    componentIdentifier: DDUIXNamespacedIdentifier,
    propertyDefinition: DDUIXStylePropertyDefinition,
  ): Set<string> {
    const baseIdentifier = styleDefinition.base;
    const propertyIdentifier = propertyDefinition.identifier;

    const parameterNames = new Set<string>();

    if (baseIdentifier) {
      const baseDefinition = this.definitions.styles.get(baseIdentifier);

      if (baseDefinition) {
        const inheritedParameterNames = this.getFlattenedStylePropertyParameterNames(
          baseDefinition,
          componentIdentifier,
          propertyDefinition,
        );

        for (const name of inheritedParameterNames) {
          parameterNames.add(name);
        }
      }
    }

    const property = styleDefinition.getDeclarationProperty(
      componentIdentifier,
      propertyIdentifier,
    );

    if (!property) return parameterNames;

    if (property instanceof DDUIXShorthandStyleProperty) {
      const parameterCount = property.parameters.length;
      const shorthand = propertyDefinition.getShorthand(parameterCount);
      if (!shorthand) return parameterNames;

      for (const name of shorthand.parameters) {
        addStylePropertyParameterName(parameterNames, propertyDefinition, name);
      }
    } else {
      for (const parameter of property.parameters) {
        addStylePropertyParameterName(
          parameterNames,
          propertyDefinition,
          parameter.identifier.toString(),
        );
      }
    }

    return parameterNames;
  }

  //#endregion
}

function addStylePropertyParameterName(
  parameterNames: Set<string>,
  propertyDefinition: DDUIXStylePropertyDefinition,
  name: string,
) {
  const alias = propertyDefinition.aliases.get(name);

  if (alias) {
    for (const name of alias.parameters) {
      parameterNames.add(name);
    }
  } else {
    parameterNames.add(name);
  }
}

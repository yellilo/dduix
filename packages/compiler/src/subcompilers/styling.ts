import {
  DDUIXStyleDefinition,
  DDUIXNamespacedIdentifier,
  DDUIXError,
  DDUIXStylePropertyDefinition,
  DDUIXShorthandStyleProperty,
  DDUIXIdentifier,
  DDUIXValue,
} from "@dduix/core";
import { nativeComponentDefinitions } from "@dduix/native";
import { DDUIXInternalSubcompiler } from "./base";

type FlattenedStyleDeclarationMap = Map<DDUIXIdentifier, FlattenedStylePropertyMap>;
type FlattenedStylePropertyMap = Map<DDUIXIdentifier, unknown>;
type StylePropertyParameters = Record<string, DDUIXValue>;

export class DDUIXInternalStylingSubcompiler extends DDUIXInternalSubcompiler {
  flattenStyleDeclarations(styleDefinition: DDUIXStyleDefinition) {
    const declarationMap: FlattenedStyleDeclarationMap = new Map();

    for (const identifier of styleDefinition.getDeclarationIdentifiers(this.definitions.styles)) {
      const properties = this.flattenStyleDeclarationProperties(styleDefinition, identifier);
      declarationMap.set(identifier, properties);
    }

    return declarationMap;
  }

  flattenStyleDeclarationProperties(
    styleDefinition: DDUIXStyleDefinition,
    componentIdentifier: DDUIXNamespacedIdentifier,
  ) {
    const propertyMap: FlattenedStylePropertyMap = new Map();

    const componentDefinition = nativeComponentDefinitions.get(componentIdentifier);
    const propertyDefinitions = componentDefinition?.styleProperties;

    if (!propertyDefinitions) {
      throw new DDUIXError("Failed to get available style properties", componentIdentifier.source);
    }

    for (const propertyDefinition of propertyDefinitions) {
      const parameters = this.flattenStylePropertyParameters(
        styleDefinition,
        componentIdentifier,
        propertyDefinition,
      );

      if (!parameters) continue;
      propertyMap.set(propertyDefinition.identifier, propertyDefinition.getJSON(parameters));
    }

    return propertyMap;
  }

  flattenStylePropertyParameters(
    styleDefinition: DDUIXStyleDefinition,
    componentIdentifier: DDUIXNamespacedIdentifier,
    propertyDefinition: DDUIXStylePropertyDefinition,
  ): StylePropertyParameters | undefined {
    const baseIdentifier = styleDefinition.base;
    const propertyIdentifier = propertyDefinition.identifier;

    let parameters: StylePropertyParameters | undefined;

    if (baseIdentifier) {
      const baseDefinition = this.definitions.styles.get(baseIdentifier);
      if (!baseDefinition) throw new DDUIXError("Unknown base style", baseIdentifier.source);

      const inheritedParameters = this.flattenStylePropertyParameters(
        baseDefinition,
        componentIdentifier,
        propertyDefinition,
      );

      if (inheritedParameters) {
        parameters = { ...inheritedParameters };
      }
    }

    const property = styleDefinition.getDeclarationProperty(
      componentIdentifier,
      propertyIdentifier,
    );

    if (!property) return parameters;
    parameters ??= {};

    if (property instanceof DDUIXShorthandStyleProperty) {
      const parameterCount = property.parameters.length;
      const shorthand = propertyDefinition.getShorthand(parameterCount);
      if (!shorthand) throw new DDUIXError("No property shorthand matched", property.source);

      for (let i = 0; i < parameterCount; i++) {
        const name = shorthand.parameters[i];
        const value = property.parameters[i];

        assignStylePropertyParameterValue(parameters, propertyDefinition, name, value);
      }
    } else {
      for (const parameter of property.parameters) {
        assignStylePropertyParameterValue(
          parameters,
          propertyDefinition,
          parameter.identifier.toString(),
          parameter.value,
        );
      }
    }

    return parameters;
  }

  //#endregion
}

function assignStylePropertyParameterValue(
  parameters: StylePropertyParameters,
  propertyDefinition: DDUIXStylePropertyDefinition,
  name: string,
  value: DDUIXValue,
) {
  const alias = propertyDefinition.aliases.get(name);

  if (alias) {
    for (const name of alias.parameters) {
      parameters[name] = value;
    }
  } else {
    parameters[name] = value;
  }
}

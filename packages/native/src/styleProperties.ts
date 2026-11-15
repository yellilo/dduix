import {
  DDUIXStylePropertyDefinition,
  DDUIXSource,
  DDUIXValueType,
  DDUIXColorStylePropertyDefinition,
  DDUIXConstraint,
  DDUIXValue,
  DDUIXStylePropertyParameterDefinition,
  DDUIXIdentifierMap,
} from "@dduix/core";

const booleanConstraint = new DDUIXConstraint(DDUIXValueType.Boolean, DDUIXSource.Internal);
const integerConstraint = new DDUIXConstraint(DDUIXValueType.Integer, DDUIXSource.Internal);
const stringConstraint = new DDUIXConstraint(DDUIXValueType.String, DDUIXSource.Internal);

export function defineColorStyleProperty(identifier: string, isOptional = true, hasAlpha = true) {
  const definition = new DDUIXColorStylePropertyDefinition(identifier, isOptional, hasAlpha);

  return definition;
}

function paddingToJSON({ top, right, bottom, left }: Record<string, DDUIXValue>) {
  if (top.equals(bottom) && left.equals(right)) {
    return [top, right];
  } else {
    return [top, right, bottom, left];
  }
}

const paddingParameters = new DDUIXIdentifierMap([
  new DDUIXStylePropertyParameterDefinition("top", false),
  new DDUIXStylePropertyParameterDefinition("right", false),
  new DDUIXStylePropertyParameterDefinition("bottom", false),
  new DDUIXStylePropertyParameterDefinition("left", false),
]);

export function definePaddingStyleProperty(identifier: string, isOptional = true) {
  const definition = new DDUIXStylePropertyDefinition(
    identifier,
    integerConstraint,
    paddingParameters,
    isOptional,
    paddingToJSON,
  );

  definition.addWildcard();

  definition.addAlias("x", ["right", "left"]);
  definition.addAlias("y", ["top", "bottom"]);
  definition.addShorthand("x", "y");

  return definition;
}

const imageParameters = new DDUIXIdentifierMap([
  new DDUIXStylePropertyParameterDefinition("path", false),
]);

export function defineImagePathStyleProperty(identifier: string, isOptional = true) {
  const definition = new DDUIXStylePropertyDefinition(
    identifier,
    stringConstraint,
    imageParameters,
    isOptional,
    ({ path }) => path,
  );

  return definition;
}

export function defineBooleanStyleProperty(
  identifier: string,
  parameterName: string,
  isOptional = true,
) {
  const parameters = new DDUIXIdentifierMap([
    new DDUIXStylePropertyParameterDefinition(parameterName, false),
  ]);

  const def = new DDUIXStylePropertyDefinition(
    identifier,
    booleanConstraint,
    parameters,
    isOptional,
    parameters => parameters[parameterName],
  );

  return def;
}

import {
  DDUIXStylePropertyDefinition,
  DDUIXColorStylePropertyDefinition,
  DDUIXConstraint,
  DDUIXValue,
  DDUIXStylePropertyParameterDefinition,
  DDUIXIdentifierMap,
  DDUIXAtomicStylePropertyDefinition,
} from "@dduix/core";
import { IMAGE_REPEAT_CONSTRAINT, INTEGER_CONSTRAINT, STRING_CONSTRAINT } from "./constraints";

export function defineAtomicStyleProperty(
  identifier: string,
  constraint: DDUIXConstraint,
  valueName: string,
  isOptional = true,
) {
  return new DDUIXAtomicStylePropertyDefinition(identifier, constraint, valueName, isOptional);
}

export function defineColorStyleProperty(identifier: string, isOptional = true, hasAlpha = true) {
  return new DDUIXColorStylePropertyDefinition(identifier, isOptional, hasAlpha);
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
    INTEGER_CONSTRAINT,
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

export function defineImagePathStyleProperty(identifier: string, isOptional = true) {
  return defineAtomicStyleProperty(identifier, STRING_CONSTRAINT, "file_path", isOptional);
}

export function defineImageRepeatStyleProperty(identifier: string, isOptional = true) {
  return defineAtomicStyleProperty(identifier, IMAGE_REPEAT_CONSTRAINT, "repeat_type", isOptional);
}

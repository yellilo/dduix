import {
  DDUIXConstraint,
  DDUIXEnumConstraint,
  DDUIXSource,
  DDUIXString,
  DDUIXValueType,
} from "@dduix/core";

export const BOOLEAN_CONSTRAINT = new DDUIXConstraint(DDUIXValueType.Boolean, DDUIXSource.Internal);
export const FLOAT_CONSTRAINT = new DDUIXConstraint(DDUIXValueType.Float, DDUIXSource.Internal);
export const INTEGER_CONSTRAINT = new DDUIXConstraint(DDUIXValueType.Integer, DDUIXSource.Internal);
export const OBJECT_CONSTRAINT = new DDUIXConstraint(DDUIXValueType.Object, DDUIXSource.Internal);
export const OBJECT_ARRAY_CONSTRAINT = new DDUIXConstraint(
  DDUIXValueType.ObjectArray,
  DDUIXSource.Internal,
);
export const STRING_CONSTRAINT = new DDUIXConstraint(DDUIXValueType.String, DDUIXSource.Internal);

export const IMAGE_REPEAT_CONSTRAINT = new DDUIXEnumConstraint(
  [
    new DDUIXString("repeat", DDUIXSource.Internal),
    new DDUIXString("stretch", DDUIXSource.Internal),
  ],
  DDUIXSource.Internal,
);

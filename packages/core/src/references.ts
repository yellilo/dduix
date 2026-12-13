import type { DDUIXConstraint } from "./constraints";
import {
  DDUIXComponentDefinition,
  DDUIXDecoratorDefinition,
  type DDUIXDefinition,
} from "./definitions";
import type { DDUIXIdentifier } from "./identifiers";
import type { DDUIXSource } from "./source";

export abstract class DDUIXReference {
  constructor(public readonly source: DDUIXSource) {}

  abstract isNullable(definition: DDUIXDefinition): boolean;
  abstract getReferencedConstraint(definition: DDUIXDefinition): DDUIXConstraint | undefined;
}

export class DDUIXAttributeValueReference extends DDUIXReference {
  constructor(
    public readonly attribute: DDUIXIdentifier,
    source: DDUIXSource,
  ) {
    super(source);
  }

  getReferencedAttributeDefinition(definition: DDUIXDefinition) {
    if (definition instanceof DDUIXComponentDefinition) {
      return definition.attributes.get(this.attribute);
    }
  }

  isNullable(definition: DDUIXDefinition) {
    return this.getReferencedAttributeDefinition(definition)?.isNullable ?? false;
  }

  getReferencedConstraint(definition: DDUIXDefinition) {
    return this.getReferencedAttributeDefinition(definition)?.constraint;
  }
}

export class DDUIXDecoratorValueReference extends DDUIXReference {
  isNullable() {
    return false;
  }

  getReferencedConstraint(definition: DDUIXDefinition) {
    if (definition instanceof DDUIXDecoratorDefinition) {
      return definition.constraint;
    }
  }
}

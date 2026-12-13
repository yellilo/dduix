import type { DDUIXConstraint } from "../constraints";
import {
  DDUIXComponentDefinition,
  DDUIXDecoratorDefinition,
  DDUIXDefinition,
} from "../definitions";
import { DDUIXTypeError } from "../errors";
import {
  DDUIXAttributeValueReference,
  DDUIXDecoratorValueReference,
  type DDUIXReference,
} from "../references";
import type { DDUIXSource } from "../source";
import { DDUIXValue } from "../value";
import { DDUIXExpression } from "./base";
import {
  DDUIXComponentExpressionEvaluationContext,
  DDUIXDecoratorExpressionEvaluationContext,
  type DDUIXExpressionEvaluationContext,
} from "./contexts";

export class DDUIXReferenceExpression extends DDUIXExpression {
  constructor(reference: DDUIXReference);
  constructor(reference: DDUIXReference, fallback: DDUIXExpression, source: DDUIXSource);
  constructor(
    public reference: DDUIXReference,
    public fallback?: DDUIXExpression,
    source?: DDUIXSource,
  ) {
    super(source ?? reference.source);
  }

  evaluate(context: DDUIXExpressionEvaluationContext) {
    if (context instanceof DDUIXComponentExpressionEvaluationContext) {
      if (this.reference instanceof DDUIXAttributeValueReference) {
        const value =
          context.attributes.get(this.reference.attribute)?.value ??
          this.fallback?.evaluate(context);

        if (value === undefined) {
          throw new DDUIXTypeError("Referenced attribute is not defined", this.reference.source);
        }

        if (value instanceof DDUIXExpression) {
          throw new DDUIXTypeError(
            "Encountered unevaluated expression when attempting to resolve reference value",
            this.reference.source,
          );
        }

        return value;
      }
    } else if (context instanceof DDUIXDecoratorExpressionEvaluationContext) {
      if (this.reference instanceof DDUIXDecoratorValueReference) {
        return context.value;
      }
    }

    throw new DDUIXTypeError("Unsupported reference", this.reference.source);
  }

  getPossibleResults(definition: DDUIXDefinition) {
    const referencedConstraint = getReferencedConstraint(definition, this.reference);
    const fallbackResults = this.fallback?.getPossibleResults(definition) ?? [];

    const results: (DDUIXValue | DDUIXConstraint)[] = [];

    if (referencedConstraint) results.push(referencedConstraint);
    if (fallbackResults) results.push(...fallbackResults);

    return results;
  }
}

function getReferencedConstraint(definition: DDUIXDefinition, reference: DDUIXReference) {
  if (definition instanceof DDUIXComponentDefinition) {
    if (reference instanceof DDUIXAttributeValueReference) {
      const attributeDefinition = definition.attributes.get(reference.attribute);
      return attributeDefinition?.constraint;
    }
  } else if (definition instanceof DDUIXDecoratorDefinition) {
    if (reference instanceof DDUIXDecoratorValueReference) {
      return definition.constraint;
    }
  }
}

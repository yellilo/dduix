import { DDUIXPlaceholderType } from "../enums";
import { DDUIXError } from "../errors";
import { DDUIXExpression, type DDUIXExpressionEvaluationContext } from "../expressions";
import { DDUIXIdentifierMap, DDUIXNamespacedIdentifier } from "../identifiers";
import { DDUIXSource } from "../source";

import { DDUIXElementAttribute, DDUIXElementDecorator } from "./attribute";

export class DDUIXElement {
  children?: DDUIXElement[];

  constructor(
    public readonly component: DDUIXNamespacedIdentifier,
    public readonly attributes: DDUIXIdentifierMap<DDUIXElementAttribute>,
    public readonly decorators: DDUIXIdentifierMap<DDUIXElementDecorator>,
    public readonly source: DDUIXSource,
  ) {}

  clone() {
    const clone = new DDUIXElement(
      this.component,
      this.attributes.clone(),
      this.decorators.clone(),
      this.source,
    );

    if (this.children) {
      clone.children = this.children.map(child => child.clone());
    }

    return clone;
  }

  evaluateExpressions(context: DDUIXExpressionEvaluationContext) {
    for (const attribute of this.attributes) {
      if (attribute.value instanceof DDUIXExpression) {
        const value = attribute.value.evaluate(context);

        const evaluatedAttribute = new DDUIXElementAttribute(
          attribute.identifier,
          value,
          attribute.source,
        );

        this.attributes.add(evaluatedAttribute);
      }
    }

    for (const decorator of this.decorators) {
      if (decorator.value instanceof DDUIXExpression) {
        const value = decorator.value.evaluate(context);

        const evaluatedDecorator = new DDUIXElementDecorator(
          decorator.identifier,
          value,
          decorator.source,
        );

        this.decorators.add(evaluatedDecorator);
      }
    }
  }
}

const placeholderIdentifier = new DDUIXNamespacedIdentifier(
  "dduix",
  "placeholder",
  DDUIXSource.Internal,
);

export class DDUIXPlaceholderElement extends DDUIXElement {
  constructor(
    public type: DDUIXPlaceholderType,
    public attributes: DDUIXIdentifierMap<DDUIXElementAttribute>,
    public decorators: DDUIXIdentifierMap<DDUIXElementDecorator>,
    source: DDUIXSource,
  ) {
    super(placeholderIdentifier, attributes, decorators, source);

    if (type === DDUIXPlaceholderType.ComponentChildren) {
      if (this.attributes.size > 0) {
        throw new DDUIXError("Children placeholder element cannot have attributes", source);
      }

      if (this.decorators.size > 0) {
        throw new DDUIXError("Children placeholder element cannot have decorators", source);
      }
    }
  }

  clone() {
    return new DDUIXPlaceholderElement(
      this.type,
      this.attributes.clone(),
      this.decorators.clone(),
      this.source,
    );
  }
}

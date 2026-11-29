import {
  DDUIXElement,
  DDUIXPlaceholderElement,
  DDUIXReferenceError,
  DDUIXComponentDefinition,
  DDUIXPlaceholderType,
  DDUIXError,
  DDUIXDecoratorDefinition,
  DDUIXMissingAttributeError,
  DDUIXElementAttribute,
  DDUIXUnknownAttributeError,
  DDUIXReference,
  DDUIXDataStoreReference,
  DDUIXConstraint,
  DDUIXValue,
  DDUIXValueType,
  DDUIXAttributeValueReference,
  DDUIXDecoratorValueReference,
  DDUIXNamespacedIdentifier,
} from "@dduix/core";
import { nativeComponentDefinitions } from "@dduix/native";

import type { MarkupContainerDefinition } from "../validator";
import { markupHasPlaceholder } from "../utils";

import { DDUIXInternalSubvalidator } from "./base";

export class DDUIXInternalMarkupSubvalidator extends DDUIXInternalSubvalidator {
  getComponentDefinition(identifier: DDUIXNamespacedIdentifier) {
    const componentDefinitions = this.definitions.components;

    return componentDefinitions.get(identifier) ?? nativeComponentDefinitions.get(identifier);
  }

  //#region Markup

  validateMarkup(scope: MarkupContainerDefinition): boolean {
    let valid = true;

    for (const element of scope.markup) {
      const elementValid = this.validateElement(element, scope);
      if (!elementValid) valid = false;
    }

    return valid;
  }

  validateElement(element: DDUIXElement, scope: MarkupContainerDefinition): boolean {
    const isPlaceholder = element instanceof DDUIXPlaceholderElement;

    return isPlaceholder
      ? this.validatePlaceholder(element, scope)
      : this.validateComponent(element, scope);
  }

  validateComponent(element: DDUIXElement, scope: MarkupContainerDefinition): boolean {
    const componentDefinition = this.getComponentDefinition(element.component);

    if (!componentDefinition) {
      this.raise(
        new DDUIXReferenceError(
          `Component "${element.component}" is not defined`,
          element.component.source,
        ),
      );
      return false;
    }

    return (
      this.validateComponentAttributes(element, componentDefinition, scope) &&
      this.validateComponentChildren(element, componentDefinition)
    );
  }

  validateComponentChildren(
    element: DDUIXElement,
    componentDefinition: DDUIXComponentDefinition,
  ): boolean {
    const expectsChildren = markupHasPlaceholder(
      componentDefinition.markup,
      DDUIXPlaceholderType.ComponentChildren,
    );

    if (expectsChildren) {
      if (element.children) return false;

      this.raise(
        new DDUIXError(
          "Component expected children but none were provided",
          element.component.source,
        ),
      );
    } else {
      if (!element.children) return false;

      this.raise(
        new DDUIXError(
          "Component did not expect children so must use a self-closing tag",
          element.component.source,
        ),
      );
    }

    return true;
  }

  //#region Placeholders

  validatePlaceholder(element: DDUIXPlaceholderElement, scope: MarkupContainerDefinition): boolean {
    switch (element.type) {
      case DDUIXPlaceholderType.ComponentChildren:
        return this.validateComponentChildrenPlaceholder(element, scope);
      case DDUIXPlaceholderType.DecoratorTarget:
        return this.validateDecoratorTargetPlaceholder(element, scope);
      default:
        this.raise(new DDUIXError("Unknown placeholder type", element.source));
        return false;
    }
  }

  validateComponentChildrenPlaceholder(
    element: DDUIXPlaceholderElement,
    scope: MarkupContainerDefinition,
  ): boolean {
    let valid = true;
    if (!(scope instanceof DDUIXComponentDefinition)) {
      valid = false;
      this.raise(
        new DDUIXError(
          "This type of placeholder is only allowed inside component definitions",
          element.source,
        ),
      );
    }

    if (element.type === DDUIXPlaceholderType.ComponentChildren) {
      for (const attribute of element.attributes) {
        valid = false;
        this.raise(
          new DDUIXError("Attributes cannot be applied to children placeholders", attribute.source),
        );
      }
    }

    return valid;
  }

  validateDecoratorTargetPlaceholder(
    element: DDUIXPlaceholderElement,
    scope: MarkupContainerDefinition,
  ): boolean {
    if (scope instanceof DDUIXDecoratorDefinition) return true;

    this.raise(
      new DDUIXError(
        "This type of placeholder is only allowed inside decorator definitions",
        element.source,
      ),
    );

    return false;
  }

  //#endregion

  //#region Attributes

  validateComponentAttributes(
    element: DDUIXElement,
    componentDefinition: DDUIXComponentDefinition,
    scope: MarkupContainerDefinition,
  ): boolean {
    let valid = true;

    for (const definition of componentDefinition.attributes) {
      if (!element.attributes.has(definition.identifier) && !definition.isOptional) {
        valid = false;
        this.raise(
          new DDUIXMissingAttributeError(
            `Element is missing required attribute "${definition.identifier}"`,
            element.component.source,
          ),
        );
      }
    }

    for (const attribute of element.attributes) {
      const attributeValid = this.validateComponentAttribute(componentDefinition, attribute, scope);
      if (!attributeValid) valid = false;
    }

    return valid;
  }

  validateComponentAttribute(
    componentDefinition: DDUIXComponentDefinition,
    attribute: DDUIXElementAttribute,
    scope: MarkupContainerDefinition,
  ): boolean {
    const attributeDefinition = componentDefinition.attributes.get(attribute.identifier);

    if (attributeDefinition === undefined) {
      this.raise(
        new DDUIXUnknownAttributeError(
          `No attribute with name "${attribute.identifier}" exists`,
          attribute.identifier.source,
        ),
      );
      return false;
    }

    if (attribute.value instanceof DDUIXReference) {
      // TODO: Data store type validation
      if (attribute.value instanceof DDUIXDataStoreReference) return true;

      const constraint = this.getConstraintOfReference(attribute.value, scope);
      if (constraint === undefined) return false;

      try {
        return constraint.subsetOf(attributeDefinition.constraint, true);
      } catch (e) {
        if (e instanceof DDUIXError) {
          e.source = attribute.value.source;
          this.raise(e);
        }
      }

      return false;
    }

    return this.validateAttributeValue(attributeDefinition.constraint, attribute.value);
  }

  validateAttributeValue(constraint: DDUIXConstraint, value: DDUIXValue): boolean {
    try {
      return value.satisfies(constraint, true);
    } catch (e) {
      if (e instanceof DDUIXError) this.raise(e);
    }

    return false;
  }

  getConstraintOfReference(reference: DDUIXReference, scope: MarkupContainerDefinition) {
    if (reference.isNegated) {
      return new DDUIXConstraint(DDUIXValueType.Boolean, reference.source);
    }

    if (
      scope instanceof DDUIXComponentDefinition &&
      reference instanceof DDUIXAttributeValueReference
    ) {
      const referencedAttributeDefinition = scope.attributes.get(reference.attribute);

      if (!referencedAttributeDefinition) {
        this.raise(
          new DDUIXUnknownAttributeError(
            `No attribute named "${reference.attribute}" exists`,
            reference.source,
          ),
        );
        return;
      }

      return referencedAttributeDefinition.constraint;
    }

    if (
      scope instanceof DDUIXDecoratorDefinition &&
      reference instanceof DDUIXDecoratorValueReference
    ) {
      return scope.constraint;
    }

    this.raise(
      new DDUIXReferenceError(
        "Referenced value is not available in the current scope",
        reference.source,
      ),
    );
  }

  //#endregion
}

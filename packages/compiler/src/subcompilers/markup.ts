import {
  DDUIXElement,
  DDUIXPlaceholderElement,
  DDUIXNamespacedIdentifier,
  DDUIXPlaceholderType,
  DDUIXError,
  DDUIXSource,
  DDUIXMarkup,
  DDUIXCycleError,
  DDUIXReferenceError,
  DDUIXValue,
  DDUIXComponentExpressionEvaluationContext,
  DDUIXDecoratorExpressionEvaluationContext,
  DDUIXComponentDefinition,
} from "@dduix/core";
import { nativeComponentDefinitions, DDUIXNativeComponentDefinition } from "@dduix/native";

import { DDUIXLayoutElement, type DDUIXLayoutElementAttributes } from "../layoutElement";
import { DDUIXInternalSubcompiler } from "./base";

export class DDUIXInternalMarkupSubcompiler extends DDUIXInternalSubcompiler {
  /** Maps elements to the element that included it in its markup */
  readonly #owners = new Map<DDUIXElement, DDUIXElement>();
  /** Maps target placeholders to the elements they are targeting */
  readonly #targets = new Map<DDUIXPlaceholderElement, DDUIXElement[]>();

  clearCache() {
    this.#owners.clear();
    this.#targets.clear();
  }

  getComponentDefinition(identifier: DDUIXNamespacedIdentifier) {
    const componentDefinitions = this.definitions.components;

    const definition =
      componentDefinitions.get(identifier) ?? nativeComponentDefinitions.get(identifier);
    if (!definition) {
      throw new DDUIXReferenceError(`Component "${identifier}" is not defined`, identifier.source);
    }

    return definition;
  }

  //#region Element Expansion

  expandElements(elements: DDUIXElement[]) {
    const output: DDUIXLayoutElement[] = [];

    for (const element of elements) {
      output.push(...this.expandElement(element));
    }

    return output;
  }

  expandElement(element: DDUIXElement) {
    if (element.decorators.size > 0) {
      return this.expandElements(this.applyElementDecorators(element));
    }

    if (element instanceof DDUIXPlaceholderElement) {
      return this.expandPlaceholderElement(element);
    }

    return this.expandComponentElement(element);
  }

  expandComponentElement(element: DDUIXElement): DDUIXLayoutElement[] {
    const componentDefinition = this.getComponentDefinition(element.component);

    this.detectComponentCycle(element);

    const markup = componentDefinition.markup.clone();
    this.assignOwnership(componentDefinition, markup, element);

    const attributes = element.attributes as DDUIXLayoutElementAttributes;
    const expandedMarkup = this.expandElements(markup.body);

    if (componentDefinition instanceof DDUIXNativeComponentDefinition) {
      const children = markup.body.length === 0 ? undefined : expandedMarkup;

      const layoutElement = new DDUIXLayoutElement(componentDefinition, attributes, children);
      return [layoutElement];
    } else {
      return expandedMarkup;
    }
  }

  expandPlaceholderElement(element: DDUIXPlaceholderElement): DDUIXLayoutElement[] {
    switch (element.type) {
      case DDUIXPlaceholderType.ComponentChildren:
        return this.expandChildrenPlaceholderElement(element);

      case DDUIXPlaceholderType.DecoratorTarget:
        return this.expandTargetPlaceholderElement(element);

      default:
        throw new DDUIXError("Unknown placeholder type", element.source);
    }
  }

  expandChildrenPlaceholderElement(element: DDUIXPlaceholderElement): DDUIXLayoutElement[] {
    const owner = this.#owners.get(element);
    if (!owner?.children) return [];

    return this.expandElements(owner.children);
  }

  expandTargetPlaceholderElement(element: DDUIXPlaceholderElement): DDUIXLayoutElement[] {
    let target = this.#targets.get(element)!;

    if (element.attributes.size > 0) {
      if (target.length !== 1) {
        throw new DDUIXError("Invalid decorator usage", DDUIXSource.Internal);
      }

      const withAttrs = target[0].clone();
      for (const attribute of element.attributes) {
        if (!withAttrs.attributes.has(attribute)) {
          withAttrs.attributes.add(attribute);
        }
      }

      target = [withAttrs];
    }

    return this.expandElements(target);
  }

  //#endregion

  //#region Decorators

  applyElementDecorators(element: DDUIXElement) {
    const initialCopy = element.clone();
    initialCopy.decorators.clear();

    let currentTarget: DDUIXElement[] = [initialCopy];

    for (const decorator of element.decorators.values.reverse()) {
      const decoratorDefinition = this.definitions.decorators.get(decorator.identifier)!;
      const markup = decoratorDefinition.markup.clone();

      for (const placeholder of markup.placeholders) {
        // const targetClone = currentTarget.map((e) => e.clone());

        this.#targets.set(placeholder, currentTarget);
      }

      const evaluationContext = new DDUIXDecoratorExpressionEvaluationContext(
        decorator.value as DDUIXValue,
      );

      for (const e of markup) {
        e.evaluateExpressions(evaluationContext);
      }

      currentTarget = markup.body;
    }

    return currentTarget;
  }

  //#endregion

  //#region Ancestor Tree

  assignOwnership(definition: DDUIXComponentDefinition, markup: DDUIXMarkup, owner: DDUIXElement) {
    const evaluationContext = new DDUIXComponentExpressionEvaluationContext(
      definition,
      owner.attributes,
    );

    for (const e of markup) {
      this.#owners.set(e, owner);
      e.evaluateExpressions(evaluationContext);
    }
  }

  *getOwnerAncestorIterator(element: DDUIXElement) {
    while (this.#owners.has(element)) {
      const owner = this.#owners.get(element)!;
      yield owner;

      element = owner;
    }
  }

  detectComponentCycle(element: DDUIXElement) {
    const elements = [element.component];

    for (const owner of this.getOwnerAncestorIterator(element)) {
      elements.push(owner.component);

      if (owner.component.toString() !== element.component.toString()) continue;

      const stack = elements.reverse().join(" → ");

      throw new DDUIXCycleError(
        `Component expansion resulted in an infinite loop: ${stack}`,
        owner.component.source,
      );
    }
  }
}

import {
  DDUIXDecoratorDefinition,
  DDUIXComponentDefinition,
  DDUIXIdentifierMap,
  DDUIXAttributeDefinition,
  DDUIXRootDefinition,
  DDUIXDuplicateIdentifierError,
  DDUIXPunctuation,
  DDUIXTypeError,
} from "@dduix/core";

import { DDUIXInternalSubparser } from "./subparser";
import { DDUIXNode, DDUIXNodeType, type DDUIXNodeUnion } from "../tree";
import { getDocumentationFromComments } from "../documentation";

export class DDUIXInternalDefinitionSubparser extends DDUIXInternalSubparser {
  parse() {
    const keyword = this.peekUntilWhitespace();

    switch (keyword) {
      case "component":
        return this.parseComponentDefinition();
      case "decorator":
        return this.parseDecoratorDefinition();
      case "root":
        return this.parseRootDefinition();
      case "abstract":
      case "style":
        return this.subparsers.styling.parseStyleDefinition();
      default:
        this.throw(`Unexpected token "${keyword}"`);
    }
  }

  parseAttributeDefinition() {
    const start = this.position;

    const identifierNode = this.subparsers.identifier.parse(DDUIXNodeType.AttributeIdentifier);
    const isNullable = this.accept(DDUIXPunctuation.Nullable);

    this.expectWhitespace();
    const constraintNode = this.subparsers.value.parseConstraint();

    this.skipWhitespace();

    let defaultValueNode: DDUIXNode<DDUIXNodeType.Value> | undefined;

    if (this.accept(DDUIXPunctuation.Assignment)) {
      if (isNullable) {
        throw new DDUIXTypeError(
          `Nullable attributes (marked with a "${DDUIXPunctuation.Nullable}") cannot have a default value`,
          identifierNode.source,
        );
      }

      this.skipWhitespace();

      const valueNode = this.subparsers.value.parseValue();
      defaultValueNode = valueNode;
    }

    const defaultValue = defaultValueNode?.data ?? null;

    const definition = new DDUIXAttributeDefinition(
      identifierNode.data,
      constraintNode.data,
      isNullable,
      defaultValue,
      this.source(start),
    );

    const node = new DDUIXNode(DDUIXNodeType.AttributeDefinition, definition);
    node.addChild(identifierNode);
    node.addChild(constraintNode);
    if (defaultValueNode) node.addChild(defaultValueNode);

    return node;
  }

  parseDecoratorDefinition() {
    const start = this.position;

    this.expect("decorator");
    this.expectWhitespace();

    const identifierNode = this.subparsers.identifier.parseNamespaced(
      DDUIXNodeType.DecoratorIdentifier,
    );
    this.expectWhitespace();

    const constraintNode = this.subparsers.value.parseConstraint();
    this.expectWhitespace();

    const markupNode = this.subparsers.markup.parse();

    const definition = new DDUIXDecoratorDefinition(
      identifierNode.data,
      constraintNode.data,
      markupNode.data,
      this.source(start),
    );
    const node = new DDUIXNode(DDUIXNodeType.DecoratorDefinition, definition);
    node.addChild(identifierNode);
    node.addChild(constraintNode);
    node.addChild(markupNode);

    return node;
  }

  parseComponentDefinition() {
    const start = this.position;

    this.expect("component");
    this.expectWhitespace();

    const identifierNode = this.subparsers.identifier.parseNamespaced(
      DDUIXNodeType.ComponentIdentifier,
    );

    this.skipWhitespace();
    const { attributeDefinitions, attributeDefinitionNodes } =
      this.parseComponentAttributeDefinitions();
    this.skipWhitespace();

    const markupNode = this.subparsers.markup.parse();

    const definition = new DDUIXComponentDefinition(
      identifierNode.data,
      attributeDefinitions,
      markupNode.data,
      this.source(start),
    );

    const node = new DDUIXNode(DDUIXNodeType.ComponentDefinition, definition);
    node.addChild(identifierNode);
    node.addChildren(attributeDefinitionNodes);
    node.addChild(markupNode);

    return node;
  }

  parseComponentAttributeDefinitions() {
    const nodes: DDUIXNodeUnion<DDUIXNodeType.AttributeDefinition | DDUIXNodeType.Comment>[] = [];
    const attributes = new DDUIXIdentifierMap<DDUIXAttributeDefinition>();

    if (this.accept(DDUIXPunctuation.AttributeDefinitionsOpen)) {
      let commentNodes = this.parser.parseComments();
      nodes.push(...commentNodes);

      while (!this.accept(DDUIXPunctuation.AttributeDefinitionsClose)) {
        const documentation = getDocumentationFromComments(
          commentNodes.map(n => n.data),
          this.position.line,
        );

        const attributeDefinitionNode = this.parseAttributeDefinition();
        const attribute = attributeDefinitionNode.data;

        if (documentation) {
          attribute.documentation = documentation;
        }

        nodes.push(attributeDefinitionNode);

        if (attributes.has(attribute)) {
          this.errors.push(
            new DDUIXDuplicateIdentifierError(
              `An attribute with the identifier "${attribute.identifier}" has already been defined`,
              attribute.identifier.source,
            ),
          );
        } else {
          attributes.add(attribute);
        }

        commentNodes = this.parser.parseComments();
        nodes.push(...commentNodes);

        if (this.accept(DDUIXPunctuation.Comma)) {
          commentNodes = this.parser.parseComments();
          nodes.push(...commentNodes);
        } else {
          this.expect(DDUIXPunctuation.AttributeDefinitionsClose);
          break;
        }
      }
    }

    return { attributeDefinitions: attributes, attributeDefinitionNodes: nodes };
  }

  parseRootDefinition() {
    const start = this.position;

    this.expect("root");
    this.expectWhitespace();

    const identifierNode = this.subparsers.identifier.parseNamespaced(DDUIXNodeType.RootIdentifier);

    this.expectWhitespace();
    this.expect("at");
    this.expectWhitespace();

    const rootPointNode = this.subparsers.identifier.parseNamespaced(
      DDUIXNodeType.RootPointIdentifier,
    );

    this.skipWhitespace();
    const markupNode = this.subparsers.markup.parse();

    const definition = new DDUIXRootDefinition(
      identifierNode.data,
      rootPointNode.data,
      markupNode.data,
      this.source(start),
    );
    const node = new DDUIXNode(DDUIXNodeType.RootDefinition, definition);
    node.addChild(identifierNode);
    node.addChild(rootPointNode);
    node.addChild(markupNode);

    return node;
  }
}

import {
  DDUIXColor,
  DDUIXColorShorthandStyleProperty,
  DDUIXDuplicateIdentifierError,
  DDUIXError,
  DDUIXIdentifierMap,
  DDUIXIdentifierSet,
  DDUIXLonghandStyleProperty,
  DDUIXLonghandStylePropertyParameter,
  DDUIXNamespacedIdentifier,
  DDUIXPunctuation,
  DDUIXShorthandStyleProperty,
  DDUIXStyleDeclaration,
  DDUIXStyleDefinition,
  DDUIXValue,
} from "@dduix/core";

import { DDUIXNode, DDUIXNodeType, type DDUIXNodeUnion } from "../tree";
import { DDUIXRegExp } from "../regExp";

import { DDUIXInternalSubparser } from "./subparser";

export class DDUIXInternalStylingSubparser extends DDUIXInternalSubparser {
  parseStyleDefinition() {
    const start = this.position;

    const isAbstract = this.accept("abstract");
    if (isAbstract) this.expectWhitespace();

    this.expect("style");
    this.expectWhitespace();

    const identifierNode = this.subparsers.identifier.parseNamespaced(
      DDUIXNodeType.StyleIdentifier,
    );

    let baseNode: DDUIXNode<DDUIXNodeType.StyleIdentifier> | undefined;
    if (this.skipWhitespace() && this.accept("extends")) {
      this.expectWhitespace();
      baseNode = this.subparsers.identifier.parseNamespaced(DDUIXNodeType.StyleIdentifier);
      this.skipWhitespace();
    }

    this.expect(DDUIXPunctuation.StyleDeclarationListOpen);
    this.skipWhitespace();

    const declarationIdentifiers = new DDUIXIdentifierSet<DDUIXNamespacedIdentifier>();
    const declarations: DDUIXStyleDeclaration[] = [];
    const declarationNodes: DDUIXNode<DDUIXNodeType.StyleDeclaration>[] = [];

    while (!this.accept(DDUIXPunctuation.StyleDeclarationListClose)) {
      try {
        const declarationNode = this.parseStyleDeclaration();
        declarationNodes.push(declarationNode);

        const declaration = declarationNode.data;

        if (declarationIdentifiers.has(declaration.component)) {
          this.errors.push(
            new DDUIXDuplicateIdentifierError(
              `Style declaration for "${declaration.component}" component already defined`,
              declaration.component.source,
            ),
          );
        } else {
          declarations.push(declaration);
          declarationIdentifiers.add(declaration.component);
        }
      } catch (e) {
        if (e instanceof DDUIXError) this.errors.push(e);
        if (!this.startsWith(DDUIXPunctuation.StyleDeclarationListClose)) {
          this.skipPast("\n");
        }
      }

      this.skipWhitespace();
    }

    const definition = new DDUIXStyleDefinition(
      identifierNode.data,
      baseNode?.data,
      isAbstract,
      declarations,
      this.source(start),
    );

    const node = new DDUIXNode(DDUIXNodeType.StyleDefinition, definition);
    node.addChild(identifierNode);
    if (baseNode) node.addChild(baseNode);
    node.addChildren(declarationNodes);

    return node;
  }

  //#region Style Declarations

  parseStyleDeclaration() {
    const start = this.position;

    const identifierNode = this.subparsers.identifier.parseNamespaced(
      DDUIXNodeType.ComponentIdentifier,
    );
    this.skipWhitespace();
    this.expect(DDUIXPunctuation.StyleDeclarationOpen);

    const properties: DDUIXStyleDeclaration["properties"] = new DDUIXIdentifierMap();
    const propertyNodes: DDUIXNodeUnion<
      DDUIXNodeType.ShorthandStyleProperty | DDUIXNodeType.LonghandStyleProperty
    >[] = [];

    this.skipWhitespace();

    while (!this.accept(DDUIXPunctuation.StyleDeclarationClose)) {
      try {
        const propertyNode = this.parseStyleProperty();
        propertyNodes.push(propertyNode);

        const property = propertyNode.data;

        if (properties.has(property)) {
          this.errors.push(
            new DDUIXDuplicateIdentifierError(
              `Style property "${property.identifier}" already defined`,
              property.identifier.source,
            ),
          );
        } else {
          properties.add(property);
        }
      } catch (e) {
        if (e instanceof DDUIXError) this.errors.push(e);
        if (!this.startsWith(DDUIXPunctuation.StyleDeclarationClose)) {
          this.skipPast("\n");
        }
      }

      this.skipWhitespace();
    }

    const declaration = new DDUIXStyleDeclaration(
      identifierNode.data,
      properties,
      this.source(start),
    );

    const node = new DDUIXNode(DDUIXNodeType.StyleDeclaration, declaration);
    node.addChild(identifierNode);
    node.addChildren(propertyNodes);

    return node;
  }

  parseStyleProperty() {
    const start = this.position;
    this.subparsers.identifier.parse(DDUIXNodeType.StylePropertyIdentifier);

    this.skipWhitespace();
    const char = this.peek();

    this.position = start;

    if (char === DDUIXPunctuation.StyleDeclarationOpen) {
      return this.parseLonghandStyleProperty();
    }

    return this.parseShorthandStyleProperty();
  }

  //#region Shorthand Properties

  parseShorthandStyleProperty() {
    const start = this.position;
    const identifierNode = this.subparsers.identifier.parse(DDUIXNodeType.StylePropertyIdentifier);
    const identifier = identifierNode.data;

    this.skipWhitespace();
    this.expect(DDUIXPunctuation.Assignment);
    this.skipWhitespace();

    let property: DDUIXShorthandStyleProperty | DDUIXLonghandStyleProperty;
    const parameterNodes: DDUIXNodeUnion[] = [];

    // Color property
    if (this.peek() === DDUIXPunctuation.ColorPrefix) {
      const colorNode = this.parseColor();
      this.skipWhitespace();
      this.expect(DDUIXPunctuation.StylePropertyDelimeter);

      property = new DDUIXColorShorthandStyleProperty(
        identifier,
        colorNode.data,
        this.source(start),
      );
      parameterNodes.push(colorNode);
    }
    // Property with regular parameters
    else {
      const parameters: DDUIXValue[] = [];

      while (!this.accept(DDUIXPunctuation.StylePropertyDelimeter)) {
        const valueNode = this.subparsers.value.parseValue();
        parameterNodes.push(valueNode);
        parameters.push(valueNode.data);

        if (!this.skipWhitespace()) {
          this.expect(DDUIXPunctuation.StylePropertyDelimeter);
          break;
        }
      }

      property = new DDUIXShorthandStyleProperty(identifier, parameters, this.source(start));
    }

    const node = new DDUIXNode(DDUIXNodeType.ShorthandStyleProperty, property);
    node.addChild(identifierNode);
    node.addChildren(parameterNodes);

    return node;
  }

  //#endregion

  //#region Longhand Properties

  parseLonghandStyleProperty() {
    const start = this.position;

    const identifierNode = this.subparsers.identifier.parse(DDUIXNodeType.StylePropertyIdentifier);
    this.skipWhitespace();
    this.expect(DDUIXPunctuation.StyleDeclarationOpen);

    const parameters: DDUIXLonghandStyleProperty["parameters"] = new DDUIXIdentifierMap();
    const parameterNodes: DDUIXNodeUnion<DDUIXNodeType.LonghandStylePropertyParameter>[] = [];

    this.skipWhitespace();

    while (!this.accept(DDUIXPunctuation.StyleDeclarationClose)) {
      try {
        const parameterNode = this.parseLonghandStylePropertyParameter();
        parameterNodes.push(parameterNode);

        const parameter = parameterNode.data;

        if (parameters.has(parameter)) {
          this.errors.push(
            new DDUIXDuplicateIdentifierError(
              `Style parameter "${parameter.identifier}" already defined`,
              parameter.identifier.source,
            ),
          );
        } else {
          parameters.add(parameter);
        }
      } catch (e) {
        if (e instanceof DDUIXError) this.errors.push(e);
        if (!this.startsWith(DDUIXPunctuation.StyleDeclarationClose)) {
          this.skipPast("\n");
        }
      }

      this.skipWhitespace();
    }

    const property = new DDUIXLonghandStyleProperty(
      identifierNode.data,
      parameters,
      this.source(start),
    );

    const node = new DDUIXNode(DDUIXNodeType.LonghandStyleProperty, property);
    node.addChild(identifierNode);
    node.addChildren(parameterNodes);

    return node;
  }

  parseLonghandStylePropertyParameter() {
    const start = this.position;

    const identifierNode = this.subparsers.identifier.parse(
      DDUIXNodeType.StylePropertyParameterIdentifier,
    );
    const identifier = identifierNode.data;

    this.skipWhitespace();
    this.expect(DDUIXPunctuation.Assignment);
    this.skipWhitespace();

    const valueNode = this.subparsers.value.parseValue();

    this.skipWhitespace();
    this.expect(DDUIXPunctuation.StylePropertyDelimeter);

    const parameter = new DDUIXLonghandStylePropertyParameter(
      identifier,
      valueNode.data,
      this.source(start),
    );

    const node = new DDUIXNode(DDUIXNodeType.LonghandStylePropertyParameter, parameter);
    node.addChild(identifierNode);
    node.addChild(valueNode);

    return node;
  }

  //#endregion

  //#region Colors

  parseColor() {
    const start = this.position;
    this.expect(DDUIXPunctuation.ColorPrefix);

    let hex = "";

    while (this.match(DDUIXRegExp.HexDigit) && hex.length < 8) {
      hex += this.pop();
    }

    if (hex.length !== 6 && hex.length !== 8) {
      this.throw("Expected 6-digit RGB color or 8-digit RGBA color", start);
    }

    const source = this.source(start);

    const red = fromHex(hex.slice(0, 2));
    const green = fromHex(hex.slice(2, 4));
    const blue = fromHex(hex.slice(4, 6));

    let color: DDUIXColor;

    if (hex.length === 6) {
      color = new DDUIXColor(red, green, blue, source);
    } else {
      const alpha = fromHex(hex.slice(6, 8));
      color = new DDUIXColor(red, green, blue, alpha, source);
    }

    return new DDUIXNode(DDUIXNodeType.Color, color);
  }

  //#endregion
}

function fromHex(hex: string) {
  return parseInt(hex, 16);
}

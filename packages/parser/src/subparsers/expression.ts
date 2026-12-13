import {
  DDUIXArithmeticExpression,
  DDUIXArithmeticOperator,
  DDUIXAttributeValueReference,
  DDUIXComparisonExpression,
  DDUIXComparisonOperator,
  DDUIXDecoratorValueReference,
  DDUIXLogicalExpression,
  DDUIXLogicalOperator,
  DDUIXNegationExpression,
  DDUIXPunctuation,
  DDUIXReferenceExpression,
  DDUIXTernaryExpression,
  DDUIXValueExpression,
} from "@dduix/core";
import { DDUIXNode, DDUIXNodeType } from "../tree";

import { DDUIXInternalSubparser } from "./subparser";

/*
()
!
/ *
+ -
<= < >= >
== !=
&&
||
? :
*/

export class DDUIXInternalExpressionSubparser extends DDUIXInternalSubparser {
  parse(): DDUIXNode<DDUIXNodeType.Expression> {
    this.expect(DDUIXPunctuation.ExpressionOpen);
    const expressionNode = this.parseTernaryOrAbove();
    this.skipWhitespace();
    this.expect(DDUIXPunctuation.ExpressionClose);

    return expressionNode;
  }

  //#region Ternary

  private parseTernaryOrAbove(): DDUIXNode<DDUIXNodeType.Expression> {
    this.skipWhitespace();
    const start = this.position;

    const expressionNode = this.parseLogicalOrOrAbove();
    this.skipWhitespace();

    if (this.accept(DDUIXPunctuation.LeftTernaryOperator)) {
      const trueNode = this.parseTernaryOrAbove();
      this.skipWhitespace();

      this.expect(DDUIXPunctuation.RightTernaryOperator);
      const falseNode = this.parseTernaryOrAbove();

      const ternaryExpression = new DDUIXTernaryExpression(
        expressionNode.data,
        trueNode.data,
        falseNode.data,
        this.source(start),
      );

      const ternaryNode = new DDUIXNode(DDUIXNodeType.Expression, ternaryExpression);
      ternaryNode.addChild(expressionNode);
      ternaryNode.addChild(trueNode);
      ternaryNode.addChild(falseNode);

      return ternaryNode;
    }

    return expressionNode;
  }

  //#endregion

  //#region Logical

  private parseLogicalOrOrAbove(): DDUIXNode<DDUIXNodeType.Expression> {
    this.skipWhitespace();
    const start = this.position;

    let leftNode = this.parseLogicalAndOrAbove();
    this.skipWhitespace();

    while (this.accept(DDUIXPunctuation.OrOperator)) {
      const rightNode = this.parseLogicalAndOrAbove();

      const orExpression = new DDUIXLogicalExpression(
        DDUIXLogicalOperator.Or,
        leftNode.data,
        rightNode.data,
        this.source(start),
      );

      const orNode = new DDUIXNode(DDUIXNodeType.Expression, orExpression);
      orNode.addChild(leftNode);
      orNode.addChild(rightNode);

      leftNode = orNode;

      this.skipWhitespace();
    }

    return leftNode;
  }

  private parseLogicalAndOrAbove(): DDUIXNode<DDUIXNodeType.Expression> {
    this.skipWhitespace();
    const start = this.position;

    let leftNode = this.parseEqualityOrAbove();
    this.skipWhitespace();

    while (this.accept(DDUIXPunctuation.AndOperator)) {
      const rightNode = this.parseEqualityOrAbove();

      const andExpression = new DDUIXLogicalExpression(
        DDUIXLogicalOperator.And,
        leftNode.data,
        rightNode.data,
        this.source(start),
      );

      const andNode = new DDUIXNode(DDUIXNodeType.Expression, andExpression);
      andNode.addChild(leftNode);
      andNode.addChild(rightNode);

      leftNode = andNode;

      this.skipWhitespace();
    }

    return leftNode;
  }

  //#endregion

  //#region Comparison

  private parseEqualityOrAbove(): DDUIXNode<DDUIXNodeType.Expression> {
    this.skipWhitespace();

    const start = this.position;
    let leftNode = this.parseRelationalOrAbove();

    while (true) {
      this.skipWhitespace();

      let operator: DDUIXComparisonOperator | undefined;

      if (this.accept(DDUIXPunctuation.EqualOperator)) {
        operator = DDUIXComparisonOperator.Equal;
      } else if (this.accept(DDUIXPunctuation.NotEqualOperator)) {
        operator = DDUIXComparisonOperator.NotEqual;
      }

      if (operator === undefined) break;

      const rightNode = this.parseRelationalOrAbove();

      const comparisonExpression = new DDUIXComparisonExpression(
        operator,
        leftNode.data,
        rightNode.data,
        this.source(start),
      );

      const comparisonNode = new DDUIXNode(DDUIXNodeType.Expression, comparisonExpression);
      comparisonNode.addChild(leftNode);
      comparisonNode.addChild(rightNode);

      leftNode = comparisonNode;
    }

    return leftNode;
  }

  private parseRelationalOrAbove(): DDUIXNode<DDUIXNodeType.Expression> {
    this.skipWhitespace();

    const start = this.position;
    let leftNode = this.parseAdditiveOrAbove();

    while (true) {
      this.skipWhitespace();

      let operator: DDUIXComparisonOperator | undefined;

      if (this.accept(DDUIXPunctuation.LessThanOrEqualOperator)) {
        operator = DDUIXComparisonOperator.LessThanOrEqual;
      } else if (this.accept(DDUIXPunctuation.LessThanOperator)) {
        operator = DDUIXComparisonOperator.LessThan;
      } else if (this.accept(DDUIXPunctuation.GreaterThanOrEqualOperator)) {
        operator = DDUIXComparisonOperator.GreaterThanOrEqual;
      } else if (this.accept(DDUIXPunctuation.GreaterThanOperator)) {
        operator = DDUIXComparisonOperator.GreaterThan;
      }

      if (operator === undefined) break;

      const rightNode = this.parseAdditiveOrAbove();

      const comparisonExpression = new DDUIXComparisonExpression(
        operator,
        leftNode.data,
        rightNode.data,
        this.source(start),
      );

      const comparisonNode = new DDUIXNode(DDUIXNodeType.Expression, comparisonExpression);
      comparisonNode.addChild(leftNode);
      comparisonNode.addChild(rightNode);

      leftNode = comparisonNode;
    }

    return leftNode;
  }

  //#endregion

  //#region Arithmetic

  private parseAdditiveOrAbove(): DDUIXNode<DDUIXNodeType.Expression> {
    this.skipWhitespace();
    const start = this.position;
    let leftNode = this.parseMultiplicativeOrAbove();

    while (true) {
      this.skipWhitespace();

      let operator: DDUIXArithmeticOperator | undefined;

      if (this.accept(DDUIXPunctuation.AddOperator)) {
        operator = DDUIXArithmeticOperator.Add;
      } else if (this.accept(DDUIXPunctuation.SubtractOperator)) {
        operator = DDUIXArithmeticOperator.Subtract;
      }

      if (operator === undefined) break;

      const rightNode = this.parseMultiplicativeOrAbove();

      const arithmeticExpression = new DDUIXArithmeticExpression(
        operator,
        leftNode.data,
        rightNode.data,
        this.source(start),
      );

      const arithmeticNode = new DDUIXNode(DDUIXNodeType.Expression, arithmeticExpression);
      arithmeticNode.addChild(leftNode);
      arithmeticNode.addChild(rightNode);

      leftNode = arithmeticNode;
    }

    return leftNode;
  }

  private parseMultiplicativeOrAbove(): DDUIXNode<DDUIXNodeType.Expression> {
    this.skipWhitespace();
    const start = this.position;
    let leftNode = this.parseNegationOrAbove();

    while (true) {
      this.skipWhitespace();

      let operator: DDUIXArithmeticOperator | undefined;

      if (this.accept(DDUIXPunctuation.DivideOperator)) {
        operator = DDUIXArithmeticOperator.Divide;
      } else if (this.accept(DDUIXPunctuation.MultiplyOperator)) {
        operator = DDUIXArithmeticOperator.Multiply;
      }

      if (operator === undefined) break;

      const rightNode = this.parseNegationOrAbove();

      const arithmeticExpression = new DDUIXArithmeticExpression(
        operator,
        leftNode.data,
        rightNode.data,
        this.source(start),
      );

      const arithmeticNode = new DDUIXNode(DDUIXNodeType.Expression, arithmeticExpression);
      arithmeticNode.addChild(leftNode);
      arithmeticNode.addChild(rightNode);

      leftNode = arithmeticNode;
    }

    return leftNode;
  }

  //#endregion

  //#region Negation

  private parseNegationOrAbove(): DDUIXNode<DDUIXNodeType.Expression> {
    this.skipWhitespace();
    const start = this.position;

    if (this.accept(DDUIXPunctuation.Negation)) {
      const expressionNode = this.parseNegationOrAbove();

      const negationExpression = new DDUIXNegationExpression(
        expressionNode.data,
        this.source(start),
      );

      const negationNode = new DDUIXNode(DDUIXNodeType.Expression, negationExpression);
      negationNode.addChild(expressionNode);

      return negationNode;
    }

    return this.parseBase();
  }

  //#endregion

  //#region Primary

  private parseBase(): DDUIXNode<DDUIXNodeType.Expression> {
    this.skipWhitespace();
    const start = this.position;

    if (this.accept(DDUIXPunctuation.LeftGroupingOperator)) {
      const groupedNode = this.parseTernaryOrAbove();

      this.skipWhitespace();
      this.expect(DDUIXPunctuation.RightGroupingOperator);

      return groupedNode;
    }

    const referenceNode = this.tryParseReference();
    if (referenceNode) {
      this.skipWhitespace();
      if (this.accept(DDUIXPunctuation.NullCoalescingOperator)) {
        const fallbackNode = this.parseLogicalOrOrAbove();

        const referenceExpression = new DDUIXReferenceExpression(
          referenceNode.data,
          fallbackNode.data,
          this.source(start),
        );

        const node = new DDUIXNode(DDUIXNodeType.Expression, referenceExpression);
        node.addChild(referenceNode);
        node.addChild(fallbackNode);
        return node;
      }

      const referenceExpression = new DDUIXReferenceExpression(referenceNode.data);
      const node = new DDUIXNode(DDUIXNodeType.Expression, referenceExpression);
      node.addChild(referenceNode);
      return node;
    }

    const valueNode = this.subparsers.value.parseValue();
    const valueExpression = new DDUIXValueExpression(valueNode.data);

    const expressionNode = new DDUIXNode(DDUIXNodeType.Expression, valueExpression);
    expressionNode.addChild(valueNode);

    return expressionNode;
  }

  tryParseReference() {
    this.skipWhitespace();
    const start = this.position;

    if (this.accept("this.")) {
      const identifierNode = this.subparsers.identifier.parse(DDUIXNodeType.AttributeIdentifier);
      const reference = new DDUIXAttributeValueReference(identifierNode.data, this.source(start));
      const node = new DDUIXNode(DDUIXNodeType.Reference, reference);
      node.addChild(identifierNode);

      return node;
    }

    if (this.accept("this")) {
      const reference = new DDUIXDecoratorValueReference(this.source(start));
      return new DDUIXNode(DDUIXNodeType.Reference, reference);
    }
  }
}

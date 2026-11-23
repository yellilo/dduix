import { DDUIXConstraint, DDUIXRangeConstraint } from "../constraints";
import { DDUIXIdentifier, DDUIXIdentifierMap } from "../identifiers";
import { DDUIXInteger, DDUIXValue } from "../value";
import { DDUIXPunctuation } from "../punctuation";
import { DDUIXSource } from "../source";

import { DDUIXDefinition } from "./base";
import { DDUIXValueType } from "../enums";

export class DDUIXStylePropertyDefinition extends DDUIXDefinition {
  aliases = new DDUIXIdentifierMap<DDUIXStylePropertyParameterAliasDefinition>();
  shorthands: DDUIXStylePropertyShorthandDefinition[] = [];

  constructor(
    name: string,
    public constraint: DDUIXConstraint,
    public parameters: DDUIXIdentifierMap<DDUIXStylePropertyParameterDefinition>,
    public isOptional = true,
    public getJSON: (parameters: Record<string, DDUIXValue>) => unknown,
  ) {
    super(new DDUIXIdentifier(name, DDUIXSource.Internal), DDUIXSource.Internal);
    this.shorthands.push(
      new DDUIXStylePropertyShorthandDefinition(parameters.identifiers.map(i => i.toString())),
    );
  }

  addAlias(name: string, parameters: string[]) {
    this.aliases.add(new DDUIXStylePropertyParameterAliasDefinition(name, parameters));
  }

  addShorthand(...parameters: string[]) {
    this.shorthands.push(new DDUIXStylePropertyShorthandDefinition(parameters));
    this.shorthands.sort((a, b) => a.parameters.length - b.parameters.length);
  }

  getShorthand(parameterCount: number) {
    return this.shorthands.find(o => o.parameters.length === parameterCount);
  }

  addWildcard() {
    this.addAlias(
      DDUIXPunctuation.Wildcard,
      this.parameters.identifiers.map(i => i.toString()),
    );
    this.addShorthand(DDUIXPunctuation.Wildcard);
  }

  toString() {
    let str = `${this.identifier} ${this.constraint} ${DDUIXPunctuation.Assignment} `;

    let shorthandCount = this.shorthands.length;

    const isColorProperty = this instanceof DDUIXColorStylePropertyDefinition;
    if (isColorProperty) shorthandCount++;

    if (isColorProperty) {
      str += `#<hex>`;
    } else {
      str += this.shorthands[0];
    }

    str += DDUIXPunctuation.StylePropertyDelimeter;

    shorthandCount--;
    if (shorthandCount) {
      str += `\n(+${shorthandCount} shorthands)`;
    }

    return str;
  }
}

export class DDUIXStylePropertyParameterDefinition extends DDUIXDefinition {
  constructor(
    name: string,
    public readonly isNullable: boolean,
    public readonly defaultValue: DDUIXValue | null = null,
  ) {
    super(new DDUIXIdentifier(name, DDUIXSource.Internal), DDUIXSource.Internal);
  }

  get isOptional() {
    return this.isNullable || this.defaultValue !== null;
  }

  toString() {
    let content = this.identifier.toString();

    if (this.isNullable) {
      content += DDUIXPunctuation.Question;
    }

    if (this.defaultValue !== null) {
      content += ` ${DDUIXPunctuation.Assignment} ${this.defaultValue}`;
    }

    return content;
  }
}

export class DDUIXStylePropertyParameterAliasDefinition extends DDUIXDefinition {
  constructor(
    name: string,
    public parameters: string[],
  ) {
    super(new DDUIXIdentifier(name, DDUIXSource.Internal), DDUIXSource.Internal);
  }

  toString() {
    return this.identifier.toString();
  }
}

export class DDUIXStylePropertyShorthandDefinition {
  constructor(public parameters: string[]) {}

  toString() {
    return this.parameters.map(name => `<${name}>`).join(" ");
  }
}

//#region Atomic Properties

export class DDUIXAtomicStylePropertyDefinition extends DDUIXStylePropertyDefinition {
  constructor(name: string, constraint: DDUIXConstraint, valueName: string, isOptional: boolean) {
    const parameter = new DDUIXStylePropertyParameterDefinition(valueName, false);
    const parameters = new DDUIXIdentifierMap([parameter]);

    super(name, constraint, parameters, isOptional, parameters => parameters[valueName]);
  }
}

//#endregion

//#region Color Properties

const INTEGER_0 = new DDUIXInteger(0, DDUIXSource.Internal);
const INTEGER_255 = new DDUIXInteger(255, DDUIXSource.Internal);

const INTEGER_0_TO_255_CONSTRAINT = new DDUIXRangeConstraint(
  DDUIXValueType.Integer,
  INTEGER_0,
  INTEGER_255,
  DDUIXSource.Internal,
);

const redParameter = new DDUIXStylePropertyParameterDefinition("red", false);
const greenParameter = new DDUIXStylePropertyParameterDefinition("green", false);
const blueParameter = new DDUIXStylePropertyParameterDefinition("blue", false);
const alphaParameter = new DDUIXStylePropertyParameterDefinition("alpha", false, INTEGER_255);

function getColorPropertyJSON({ red, green, blue, alpha }: Record<string, DDUIXValue>) {
  const includeAlpha = alpha !== undefined && !alpha.equals(INTEGER_255);

  return includeAlpha ? [red, green, blue, alpha] : [red, green, blue];
}

export class DDUIXColorStylePropertyDefinition extends DDUIXStylePropertyDefinition {
  constructor(
    name: string,
    isOptional: boolean,
    public hasAlpha = true,
  ) {
    const parameters = new DDUIXIdentifierMap<DDUIXStylePropertyParameterDefinition>();
    parameters.add(redParameter);
    parameters.add(greenParameter);
    parameters.add(blueParameter);

    if (hasAlpha) {
      parameters.add(alphaParameter);
    }

    super(name, INTEGER_0_TO_255_CONSTRAINT, parameters, isOptional, getColorPropertyJSON);

    if (hasAlpha) this.addShorthand("red", "green", "blue");
  }
}

//#endregion

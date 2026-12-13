/* eslint-disable @typescript-eslint/no-duplicate-enum-values */
export enum DDUIXPunctuation {
  Asterisk = "*",
  At = "@",
  And = "&",
  Bar = "|",
  Colon = ":",
  Comma = ",",
  Dot = ".",
  Equals = "=",
  Exclamation = "!",
  Hash = "#",
  Minus = "-",
  Plus = "+",
  Semicolon = ";",
  Question = "?",

  Assignment = Equals,
  ColorPrefix = Hash,
  DecimalPoint = Dot,
  EnumSeparator = Bar,
  Negation = Exclamation,
  Nullable = Question,
  RangeSeparator = Dot + Dot,
  StylePropertyDelimeter = Semicolon,
  Wildcard = Asterisk,

  // Slashes
  Slash = "/",
  BackSlash = "\\",

  // Brackets
  LeftAngleBracket = "<",
  RightAngleBracket = ">",
  AngleBrackets = LeftAngleBracket + RightAngleBracket,

  LeftCurlyBracket = "{",
  RightCurlyBracket = "}",
  CurlyBrackets = LeftCurlyBracket + RightCurlyBracket,

  LeftRoundBracket = "(",
  RightRoundBracket = ")",
  RoundBrackets = LeftRoundBracket + RightRoundBracket,

  LeftSquareBracket = "[",
  RightSquareBracket = "]",
  SquareBrackets = LeftSquareBracket + RightSquareBracket,

  // Identifiers
  NamespaceSeparator = Colon,

  // Markup
  ElementStartTagOpen = LeftAngleBracket,
  ElementStartTagClose = RightAngleBracket,
  ElementStartTagSelfClose = Slash + RightAngleBracket,

  ElementEndTagOpen = LeftAngleBracket + Slash,
  ElementEndTagClose = RightAngleBracket,

  ElementDecoratorPrefix = At,

  // Strings
  DoubleQuote = '"',
  SingleQuote = "'",
  Quotes = DoubleQuote + SingleQuote,

  StringEscape = BackSlash,

  // Scopes
  ConstraintDomainOpen = LeftAngleBracket,
  ConstraintDomainClose = RightAngleBracket,

  ExpressionOpen = LeftCurlyBracket,
  ExpressionClose = RightCurlyBracket,

  ReferenceOpen = LeftCurlyBracket,
  ReferenceClose = RightCurlyBracket,

  MarkupOpen = LeftCurlyBracket,
  MarkupClose = RightCurlyBracket,

  AttributeDefinitionsOpen = LeftRoundBracket,
  AttributeDefinitionsClose = RightRoundBracket,

  StyleDeclarationListOpen = LeftCurlyBracket,
  StyleDeclarationListClose = RightCurlyBracket,

  StyleDeclarationOpen = LeftCurlyBracket,
  StyleDeclarationClose = RightCurlyBracket,

  // Operators
  LeftGroupingOperator = LeftRoundBracket,
  RightGroupingOperator = RightRoundBracket,

  LeftTernaryOperator = Question,
  RightTernaryOperator = Colon,

  AndOperator = And + And,
  OrOperator = Bar + Bar,

  AddOperator = Plus,
  SubtractOperator = Minus,
  DivideOperator = Slash,
  MultiplyOperator = Asterisk,

  EqualOperator = Equals + Equals,
  NotEqualOperator = Negation + Equals,

  LessThanOperator = "<",
  LessThanOrEqualOperator = LessThanOperator + Equals,
  GreaterThanOperator = ">",
  GreaterThanOrEqualOperator = GreaterThanOperator + Equals,

  NullCoalescingOperator = Question + Question,
}

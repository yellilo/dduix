import { DDUIXDefinitions, DDUIXStyleDefinition, type DDUIXRootDefinition } from "@dduix/core";

import { DDUIXCompiledRootDefinition, DDUIXCompiledStyleDefinition } from "./definitions";
import { DDUIXInternalSubcompilers } from "./subcompilers";

export class DDUIXInternalCompiler {
  constructor() {}

  subcompilers = new DDUIXInternalSubcompilers(this);
  definitions = new DDUIXDefinitions();

  compiledRoots: DDUIXCompiledRootDefinition[] = [];
  compiledStyles: DDUIXCompiledStyleDefinition[] = [];

  public compileRoots(definitions: DDUIXDefinitions) {
    this.definitions = definitions;
    this.compiledRoots = [];

    for (const definition of definitions.roots) {
      this.compiledRoots.push(this.compileRootDefinition(definition));
    }
  }

  public compileStyles(definitions: DDUIXDefinitions) {
    this.definitions = definitions;
    this.compiledStyles = [];

    for (const definition of definitions.styles) {
      if (definition.isAbstract) continue;
      this.compiledStyles.push(this.compileStyleDefinition(definition));
    }
  }

  private compileRootDefinition(definition: DDUIXRootDefinition): DDUIXCompiledRootDefinition {
    const compiled = new DDUIXCompiledRootDefinition(
      definition.identifier,
      definition.rootPoint,
      this.subcompilers.markup.expandElements(definition.markup.body),
      definition.source,
    );

    this.subcompilers.markup.clearCache();

    return compiled;
  }

  private compileStyleDefinition(definition: DDUIXStyleDefinition): DDUIXCompiledStyleDefinition {
    const compiledDeclarations: Record<string, Record<string, unknown>> = {};
    const flattenedDeclarations = this.subcompilers.styling.flattenStyleDeclarations(definition);

    for (const [component, properties] of flattenedDeclarations) {
      const props: Record<string, unknown> = {};

      for (const [name, value] of properties) {
        props[name.toString()] = value;
      }

      compiledDeclarations[component.toString()] = props;
    }

    return new DDUIXCompiledStyleDefinition(
      definition.identifier,
      compiledDeclarations,
      definition.source,
    );
  }
}

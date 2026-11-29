import {
  DDUIXConstraint,
  DDUIXIdentifier,
  DDUIXIdentifierMap,
  DDUIXNamespacedIdentifier,
  DDUIXSource,
  DDUIXStylePropertyDefinition,
  DDUIXValue,
} from "@dduix/core";
import { DDUIXNativeComponentDefinition, DDUIXNativeAttributeDefinition } from "../definitions";
import { nativeNamespace } from "../namespace";

export const nativeComponentDefinitions = new DDUIXIdentifierMap<DDUIXNativeComponentDefinition>();

export function defineNativeComponent({
  name,
  wantsChildren,
  attributes,
  styleProperties,
}: {
  name: string;
  wantsChildren: boolean;
  attributes?: DDUIXNativeAttributeDefinition[];
  styleProperties?: DDUIXStylePropertyDefinition[];
}) {
  const definition = new DDUIXNativeComponentDefinition(
    new DDUIXNamespacedIdentifier(nativeNamespace, name, DDUIXSource.Internal),
    new DDUIXIdentifierMap(attributes),
    new DDUIXIdentifierMap(styleProperties),
    wantsChildren,
  );

  nativeComponentDefinitions.add(definition);
}

export function defineNativeAttribute(
  name: string,
  constraint: DDUIXConstraint,
  defaultValue?: DDUIXValue | null,
) {
  return new DDUIXNativeAttributeDefinition(
    new DDUIXIdentifier(name, DDUIXSource.Internal),
    constraint,
    defaultValue !== undefined,
    defaultValue ?? null,
  );
}

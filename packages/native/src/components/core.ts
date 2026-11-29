import {
  BOOLEAN_CONSTRAINT,
  OBJECT_CONSTRAINT,
  OBJECT_ARRAY_CONSTRAINT,
  STRING_CONSTRAINT,
} from "../utils";

import { defineNativeAttribute, defineNativeComponent } from "./definitions";

defineNativeComponent({
  name: "context",
  wantsChildren: true,
  attributes: [defineNativeAttribute("data", OBJECT_CONSTRAINT)],
});

defineNativeComponent({
  name: "context_list",
  wantsChildren: true,
  attributes: [defineNativeAttribute("data", OBJECT_ARRAY_CONSTRAINT)],
});

defineNativeComponent({
  name: "extension_point",
  wantsChildren: false,
  attributes: [defineNativeAttribute("name", STRING_CONSTRAINT)],
});

defineNativeComponent({
  name: "visibility",
  wantsChildren: true,
  attributes: [defineNativeAttribute("visible", BOOLEAN_CONSTRAINT)],
});

import {
  BOOLEAN_CONSTRAINT,
  FLOAT_CONSTRAINT,
  INTEGER_CONSTRAINT,
  OBJECT_CONSTRAINT,
  OBJECT_ARRAY_CONSTRAINT,
  STRING_CONSTRAINT,
  FALSE_VALUE,
  TRUE_VALUE,
  defineImagePathStyleProperty,
  defineAtomicStyleProperty,
  definePaddingStyleProperty,
  defineColorStyleProperty,
  defineImageRepeatStyleProperty,
} from "../utils";

import { defineNativeAttribute, defineNativeComponent } from "./definitions";

const LABEL_ATTRIBUTE = defineNativeAttribute("label", STRING_CONSTRAINT);
const TITLE_ATTRIBUTE = defineNativeAttribute("title", STRING_CONSTRAINT);
const DESCRIPTION_ATTRIBUTE = defineNativeAttribute("description", STRING_CONSTRAINT, null);
const TOOLTIP_ATTRIBUTE = defineNativeAttribute("tooltip", STRING_CONSTRAINT, null);

const DISABLED_ATTRIBUTE = defineNativeAttribute("disabled", BOOLEAN_CONSTRAINT, FALSE_VALUE);
const STYLE_ID_ATTRIBUTE = defineNativeAttribute("style_id", STRING_CONSTRAINT, null);

const ON_CHANGE_ATTRIBUTE = defineNativeAttribute("on_change", OBJECT_CONSTRAINT, null);
const ON_CLICK_ATTRIBUTE = defineNativeAttribute("on_click", OBJECT_CONSTRAINT, null);

const BOOLEAN_VALUE_ATTRIBUTE = defineNativeAttribute("value", BOOLEAN_CONSTRAINT);
const FLOAT_VALUE_ATTRIBUTE = defineNativeAttribute("value", FLOAT_CONSTRAINT);
const INTEGER_VALUE_ATTRIBUTE = defineNativeAttribute("value", INTEGER_CONSTRAINT);
const STRING_VALUE_ATTRIBUTE = defineNativeAttribute("value", STRING_CONSTRAINT);

defineNativeComponent({
  name: "form_button",
  wantsChildren: false,
  attributes: [
    LABEL_ATTRIBUTE,
    DISABLED_ATTRIBUTE,
    ON_CLICK_ATTRIBUTE,
    TOOLTIP_ATTRIBUTE,
    defineNativeAttribute("image_src", STRING_CONSTRAINT, null),
    defineNativeAttribute("image_pack_id", STRING_CONSTRAINT, null),
    STYLE_ID_ATTRIBUTE,
  ],
});

defineNativeComponent({
  name: "form_close_button",
  wantsChildren: false,
  attributes: [ON_CLICK_ATTRIBUTE],
});

defineNativeComponent({
  name: "form_divider",
  wantsChildren: false,
  attributes: [STYLE_ID_ATTRIBUTE],
});

defineNativeComponent({
  name: "form_dropdown",
  wantsChildren: false,
  attributes: [
    LABEL_ATTRIBUTE,
    INTEGER_VALUE_ATTRIBUTE,
    defineNativeAttribute("options", OBJECT_ARRAY_CONSTRAINT),
    defineNativeAttribute("visible", BOOLEAN_CONSTRAINT, TRUE_VALUE),
    DISABLED_ATTRIBUTE,
    ON_CHANGE_ATTRIBUTE,
    DESCRIPTION_ATTRIBUTE,
    STYLE_ID_ATTRIBUTE,
  ],
});

defineNativeComponent({
  name: "form_horizontal_stack",
  wantsChildren: true,
});

defineNativeComponent({
  name: "form_image",
  wantsChildren: false,
  attributes: [
    defineNativeAttribute("src", STRING_CONSTRAINT),
    defineNativeAttribute("pack", STRING_CONSTRAINT),
    defineNativeAttribute("width", FLOAT_CONSTRAINT),
    TOOLTIP_ATTRIBUTE,
    ON_CLICK_ATTRIBUTE,
    defineNativeAttribute("clickable", STRING_CONSTRAINT, FALSE_VALUE),
  ],
});

defineNativeComponent({
  name: "form_panel",
  wantsChildren: true,
  attributes: [defineNativeAttribute("color_mode", STRING_CONSTRAINT)],
  styleProperties: [
    defineImagePathStyleProperty("image"),
    defineImageRepeatStyleProperty("image_repeat_right_left"),
    defineImageRepeatStyleProperty("image_repeat_top_bottom"),
    definePaddingStyleProperty("padding"),
  ],
});

defineNativeComponent({
  name: "form_scroll_view",
  wantsChildren: true,
  attributes: [defineNativeAttribute("floating", BOOLEAN_CONSTRAINT, TRUE_VALUE)],
});

defineNativeComponent({
  name: "form_slider",
  wantsChildren: true,
  attributes: [
    TITLE_ATTRIBUTE,
    FLOAT_VALUE_ATTRIBUTE,
    defineNativeAttribute("min_value", FLOAT_CONSTRAINT),
    defineNativeAttribute("max_value", FLOAT_CONSTRAINT),
    defineNativeAttribute("step", FLOAT_CONSTRAINT),
    defineNativeAttribute("fixed_format_digits", INTEGER_CONSTRAINT, null),
    DISABLED_ATTRIBUTE,
    ON_CHANGE_ATTRIBUTE,
    DESCRIPTION_ATTRIBUTE,
    TOOLTIP_ATTRIBUTE,
    STYLE_ID_ATTRIBUTE,
  ],
});

defineNativeComponent({
  name: "form_spacing",
  wantsChildren: true,
});

defineNativeComponent({
  name: "form_switch",
  wantsChildren: false,
  attributes: [
    TITLE_ATTRIBUTE,
    BOOLEAN_VALUE_ATTRIBUTE,
    DISABLED_ATTRIBUTE,
    ON_CHANGE_ATTRIBUTE,
    DESCRIPTION_ATTRIBUTE,
    TOOLTIP_ATTRIBUTE,
    STYLE_ID_ATTRIBUTE,
  ],
});

defineNativeComponent({
  name: "form_label",
  wantsChildren: false,
  attributes: [
    defineNativeAttribute("text", STRING_CONSTRAINT),
    defineNativeAttribute("type", STRING_CONSTRAINT, null),
    defineNativeAttribute("multiline", BOOLEAN_CONSTRAINT, FALSE_VALUE),
    STYLE_ID_ATTRIBUTE,
  ],
  styleProperties: [
    defineColorStyleProperty("color"),
    defineAtomicStyleProperty("shadow", BOOLEAN_CONSTRAINT, "enabled"),
  ],
});

defineNativeComponent({
  name: "form_textfield",
  wantsChildren: false,
  attributes: [
    LABEL_ATTRIBUTE,
    STRING_VALUE_ATTRIBUTE,
    DISABLED_ATTRIBUTE,
    ON_CHANGE_ATTRIBUTE,
    DESCRIPTION_ATTRIBUTE,
    TOOLTIP_ATTRIBUTE,
    STYLE_ID_ATTRIBUTE,
  ],
  styleProperties: [
    defineColorStyleProperty("text_color", false),
    defineColorStyleProperty("text_color_disabled", false),
    defineColorStyleProperty("caret_color", false),
    defineColorStyleProperty("selection_background_color", false),
    defineImagePathStyleProperty("default_image"),
    defineImagePathStyleProperty("disabled_image"),
    defineImagePathStyleProperty("focused_image"),
    defineImagePathStyleProperty("hovered_image"),
    defineImagePathStyleProperty("panel_image"),
  ],
});

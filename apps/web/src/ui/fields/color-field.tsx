import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerAreaThumb,
  ColorPickerEyeDropper,
  ColorPickerSlider,
  ColorPickerSliderThumb,
  createColorPickerController,
} from "@ui-sdk/react/color-picker";
import { Input } from "@ui-sdk/react/input";
import { Popover, PopoverContent, PopoverTrigger } from "@ui-sdk/react/popover";
import { useState, type KeyboardEvent } from "react";

import { COLOR } from "../../content/controls";
import { PipetteIcon } from "../icons";

/** 10%, rounded up. Anything fainter disappears on a phone. */
const FAINTEST = 26;

interface IColorField {
  label: string;
  /** 6 or 8 lowercase hex digits, without the "#". */
  value: string;
  hasOpacity: boolean;
  onChange: (value: string) => void;
}

function digitsOf(color: string, hasOpacity: boolean): string {
  const digits = color.replace("#", "").toLowerCase();
  const solid = digits.slice(0, 6);
  const alpha = Number.parseInt(digits.slice(6) || "ff", 16);

  if (!hasOpacity || alpha === 255) return solid;

  return solid + Math.max(alpha, FAINTEST).toString(16);
}

function opacityOf(digits: string): string {
  return `${Math.round((Number.parseInt(digits.slice(6) || "ff", 16) / 255) * 100)}%`;
}

interface IHexInput {
  value: string;
  /** Reads any CSS color. Returns false when the text isn't one. */
  onCommit: (color: string) => boolean;
}

/** Codes are often pasted without the "#", so it's optional here. */
function HexInput(props: IHexInput) {
  const { value, onCommit } = props;
  const [draft, setDraft] = useState<string>();

  const commit = () => {
    const text = draft?.trim() ?? "";

    if (text) onCommit(/^[\da-f]{3,8}$/i.test(text) ? `#${text}` : text);

    setDraft(undefined);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Enter") commit();
    if (event.key !== "Escape" || draft === undefined) return;

    // The first Escape drops the typed text, the next one closes the popover.
    event.preventDefault();
    setDraft(undefined);
  };

  return (
    <Input
      className="ui-input"
      aria-label={COLOR.hex}
      spellCheck={false}
      autoComplete="off"
      value={draft ?? value.toUpperCase()}
      onValueChange={(next) => setDraft(next)}
      onBlur={commit}
      onKeyDown={onKeyDown}
    />
  );
}

export function ColorField(props: IColorField) {
  const { label, value, hasOpacity, onChange } = props;
  const color = `#${value}`;
  const [picker] = useState(() => createColorPickerController());

  return (
    <ColorPicker
      className="ui-color"
      aria-label={label}
      format="hex"
      controller={picker}
      value={color}
      onValueChange={(next) => {
        const digits = digitsOf(next, hasOpacity);

        if (digits !== value) onChange(digits);
      }}
    >
      <Popover>
        <PopoverTrigger className="ui-color-row">
          <span className="ui-swatch" style={{ color }} />
          <span className="ui-color-name">{label}</span>
          <span className="ui-color-code">{value.slice(0, 6).toUpperCase()}</span>
          {hasOpacity && <span className="ui-color-alpha">{opacityOf(value)}</span>}
        </PopoverTrigger>
        <PopoverContent
          className="ui-popup ui-color-popup"
          aria-label={label}
          align="start"
          sideOffset={6}
          collisionPadding={8}
          initialFocus="[data-slot='color-picker-area-thumb']"
        >
          <ColorPickerArea className="ui-color-area">
            <ColorPickerAreaThumb className="ui-color-thumb" aria-label={COLOR.shade} />
          </ColorPickerArea>
          <ColorPickerSlider className="ui-color-slider ui-color-hue" channel="hue">
            <ColorPickerSliderThumb className="ui-color-thumb" aria-label={COLOR.hue} />
          </ColorPickerSlider>
          {hasOpacity && (
            <ColorPickerSlider className="ui-color-slider ui-color-opacity" channel="alpha">
              <ColorPickerSliderThumb className="ui-color-thumb" aria-label={COLOR.opacity} />
            </ColorPickerSlider>
          )}
          <div className="ui-color-bottom">
            <div className="ui-box">
              <HexInput value={value} onCommit={(next) => picker.setValue(next)} />
            </div>
            <ColorPickerEyeDropper className="ui-icon-button" aria-label={COLOR.pick}>
              <PipetteIcon />
            </ColorPickerEyeDropper>
          </div>
        </PopoverContent>
      </Popover>
    </ColorPicker>
  );
}

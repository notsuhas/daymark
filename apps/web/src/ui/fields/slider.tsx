import {
  Slider as Root,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValue,
} from "@ui-sdk/react/slider";
import { Field, FieldLabel } from "@ui-sdk/react/field";

interface ISlider {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  format?: (value: number) => string;
  onChange: (value: number) => void;
}

export function Slider(props: ISlider) {
  const { label, value, min, max, step = 1, format = String, onChange } = props;

  return (
    <Field className="ui-field ui-slider">
      <Root
        value={value}
        min={min}
        max={max}
        step={step}
        format={format}
        thumbAlignment="edge"
        onValueChange={(next) => onChange(next)}
      >
        <div className="ui-slider-top">
          <FieldLabel className="ui-label">{label}</FieldLabel>
          <SliderValue className="ui-slider-value" />
        </div>
        <SliderControl className="ui-slider-control">
          <SliderTrack className="ui-slider-track">
            <SliderIndicator className="ui-slider-fill" />
            <SliderThumb className="ui-slider-thumb" />
          </SliderTrack>
        </SliderControl>
      </Root>
    </Field>
  );
}

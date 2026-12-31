import { useRef, useState } from "react";

import { PHOTO } from "../../content/strings";
import { openPhoto, type IPhoto } from "../../photo/photo";
import { Slider } from "../../ui/fields/slider";

interface IPhotoFields {
  photo: IPhoto | undefined;
  onChange: (photo: IPhoto | undefined) => void;
}

export function PhotoFields(props: IPhotoFields) {
  const { photo, onChange } = props;
  const input = useRef<HTMLInputElement>(null);
  const [isUnreadable, setIsUnreadable] = useState(false);

  const open = async (file: File | undefined) => {
    if (!file) return;

    try {
      onChange(await openPhoto(file));
      setIsUnreadable(false);
    } catch {
      setIsUnreadable(true);
    }
  };

  return (
    <>
      <fieldset className="background">
        <legend>{PHOTO.title}</legend>
        <input
          ref={input}
          type="file"
          accept="image/*"
          hidden
          aria-label={PHOTO.add}
          onChange={(event) => {
            void open(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
        <div className="background-options">
          <button
            type="button"
            className="tile"
            aria-pressed={!photo}
            onClick={() => onChange(undefined)}
          >
            {PHOTO.plain}
          </button>
          <button
            type="button"
            className="tile"
            aria-pressed={Boolean(photo)}
            onClick={() => input.current?.click()}
          >
            {photo ? PHOTO.change : PHOTO.add}
          </button>
        </div>
        {isUnreadable && (
          <p className="error" role="alert">
            {PHOTO.unreadable}
          </p>
        )}
      </fieldset>
      {photo && (
        <>
          <Slider
            label={PHOTO.zoom}
            min={100}
            max={400}
            value={Math.round(photo.zoom * 100)}
            format={(value) => `${value}%`}
            onChange={(zoom) => onChange({ ...photo, zoom: zoom / 100 })}
          />
          <Slider
            label={PHOTO.dim}
            min={0}
            max={90}
            value={photo.dim}
            format={(value) => `${value}%`}
            onChange={(dim) => onChange({ ...photo, dim })}
          />
          <Slider
            label={PHOTO.blur}
            min={0}
            max={30}
            value={photo.blur}
            onChange={(blur) => onChange({ ...photo, blur })}
          />
        </>
      )}
    </>
  );
}

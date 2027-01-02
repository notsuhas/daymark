import type { TDay, TDesign, TRecord } from "@daymark/core";
import { useEffect, useMemo, useRef, useState } from "react";

import { PREVIEW } from "../content";
import type { TChange } from "../design/use-draft";
import { useQuote } from "../design/use-quote";
import { movePhoto, renderPhoto, type IPhoto } from "../photo/photo";
import { PhoneFrame } from "../phone/phone-frame";
import { Button } from "../ui/button";
import { Choice } from "../ui/fields/choice";
import { GridHandle } from "./grid-handle";
import { isLight, paintWallpaper } from "./paint";
import { sampleRecord } from "./sample-record";
import { useDrag } from "./use-drag";

interface IPhonePreview {
  design: TDesign;
  today: TDay;
  platform: "iphone" | "android";
  photo: IPhoto | undefined;
  /** What was noted so far, or undefined to make it up. */
  record: TRecord | undefined;
  onChange: TChange;
  onPhotoChange: (photo: IPhoto) => void;
}

export function PhonePreview(props: IPhonePreview) {
  const { design, today, platform, photo, record, onChange, onPhotoChange } = props;
  const canvas = useRef<HTMLCanvasElement>(null);
  const [target, setTarget] = useState<"marks" | "photo">("marks");
  const { w, h } = design;
  const isMovingPhoto = photo !== undefined && target === "photo";
  const isMoved = design.dx !== 0 || design.dy !== 0 || design.size !== 100;
  const quote = useQuote(today, design.quote === "1");
  const background = useMemo(
    () => photo && renderPhoto(photo, w, h, design.ground),
    [photo, w, h, design.ground],
  );

  useEffect(() => {
    if (canvas.current)
      paintWallpaper(canvas.current, design, today, background, {
        quote,
        record: record ?? sampleRecord(today),
      });
  }, [design, today, background, quote, record]);

  return (
    <div className="preview" data-no-drag>
      <div className="preview-title">
        <span>{PREVIEW.title}</span>
        <Button
          variant="ghost"
          disabled={!isMoved}
          onClick={() => onChange({ dx: "0", dy: "0", size: "100" })}
        >
          {PREVIEW.reset}
        </Button>
      </div>
      <PhoneFrame
        platform={platform}
        width={w}
        height={h}
        isDarkText={!photo && isLight(design.ground)}
        clock={design.clock}
        stretch={design.stretch}
        widgets={design.widgets}
      >
        <canvas ref={canvas} role="img" aria-label={PREVIEW.label} />
        {isMovingPhoto ? (
          <PhotoHandle photo={photo} design={design} onChange={onPhotoChange} />
        ) : (
          <GridHandle design={design} today={today} onChange={onChange} />
        )}
      </PhoneFrame>
      {photo && (
        <Choice
          isLabelHidden
          label={PREVIEW.moveLabel}
          value={target}
          options={[
            { value: "marks", label: PREVIEW.moveMarks },
            { value: "photo", label: PREVIEW.movePhoto },
          ]}
          onChange={setTarget}
        />
      )}
      <p className="hint">{isMovingPhoto ? PREVIEW.hintPhoto : PREVIEW.hintMarks}</p>
    </div>
  );
}

interface IPhotoHandle {
  photo: IPhoto;
  design: TDesign;
  onChange: (photo: IPhoto) => void;
}

const PHOTO_KEY_STEP = 40;

function PhotoHandle(props: IPhotoHandle) {
  const { photo, design, onChange } = props;
  const drag = useDrag(photo, (start, move) => {
    const by = { x: move.x * design.w, y: move.y * design.h };

    onChange({ ...movePhoto({ ...photo, x: start.x, y: start.y }, by, design.w, design.h) });
  });
  const steps: Record<string, { x: number; y: number }> = {
    ArrowLeft: { x: -PHOTO_KEY_STEP, y: 0 },
    ArrowRight: { x: PHOTO_KEY_STEP, y: 0 },
    ArrowUp: { x: 0, y: -PHOTO_KEY_STEP },
    ArrowDown: { x: 0, y: PHOTO_KEY_STEP },
  };

  return (
    <button
      type="button"
      className="photo-handle"
      aria-label={PREVIEW.photo}
      {...drag}
      onKeyDown={(event) => {
        const step = steps[event.key];

        if (!step) return;

        event.preventDefault();
        onChange(movePhoto(photo, step, design.w, design.h));
      }}
    />
  );
}

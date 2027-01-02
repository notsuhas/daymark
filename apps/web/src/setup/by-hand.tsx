import type { ReactNode } from "react";

import { GUIDES, SETUP, type TGuideSlot } from "../content";
import { Fold } from "../ui/fold";
import { Films } from "./film/films";
import { GuideParts } from "./guide-parts";

interface IByHand {
  place: "guide" | "panel";
  slots: Partial<Record<TGuideSlot, ReactNode>>;
}

/** The steps and films for building the iPhone shortcut without the ready-made one. */
export function ByHand({ place, slots }: IByHand) {
  return (
    <div className="folds">
      <Fold title={SETUP.byHand}>
        <Films platform="iphone" place={place} />
        <GuideParts parts={GUIDES.iphone.byHand ?? []} slots={slots} />
      </Fold>
    </div>
  );
}

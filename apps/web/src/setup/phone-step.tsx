import { PANEL, type TPlatform } from "../content";
import { Button } from "../ui/button";
import { AndroidOutline, IphoneOutline } from "./outlines";

const OUTLINES = { iphone: IphoneOutline, android: AndroidOutline };

interface IPhoneStep {
  /** Already chosen on a phone, where the browser tells which kind it is. */
  selected: TPlatform | undefined;
  onPick: (platform: TPlatform) => void;
}

export function PhoneStep(props: IPhoneStep) {
  const { selected, onPick } = props;

  return (
    <div className="phone-step">
      <h2>{PANEL.phoneTitle}</h2>
      <p>{PANEL.phoneLead}</p>
      <div className="phone-options">
        {(["iphone", "android"] as const).map((platform) => {
          const Outline = OUTLINES[platform];

          return (
            <button
              key={platform}
              type="button"
              aria-current={platform === selected}
              onClick={() => onPick(platform)}
            >
              <Outline />
              <strong>{PANEL.platforms[platform]}</strong>
              <span>{PANEL.apps[platform]}</span>
            </button>
          );
        })}
      </div>
      {selected && (
        <Button size="l" onClick={() => onPick(selected)}>
          {PANEL.continueWith(PANEL.platforms[selected])}
        </Button>
      )}
    </div>
  );
}

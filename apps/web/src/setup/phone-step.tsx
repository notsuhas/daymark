import { PANEL, type TPlatform } from "../content/strings";
import { AndroidOutline, IphoneOutline } from "./outlines";

const OUTLINES = { iphone: IphoneOutline, android: AndroidOutline };

export function PhoneStep(props: { onPick: (platform: TPlatform) => void }) {
  return (
    <div className="phone-step">
      <h2>{PANEL.phoneTitle}</h2>
      <p>{PANEL.phoneLead}</p>
      <div className="phone-options">
        {(["iphone", "android"] as const).map((platform) => {
          const Outline = OUTLINES[platform];

          return (
            <button key={platform} type="button" onClick={() => props.onPick(platform)}>
              <Outline />
              <strong>{PANEL.platforms[platform]}</strong>
              <span>{PANEL.apps[platform]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

import { createRoot } from "react-dom/client";

import "../src/styles/tokens.css";
import "../src/styles/phone.css";
import "./layers.css";
import { SITE } from "../src/content";
import { LockScreen } from "../src/phone/lock-screen";
import type { IFilm } from "./film";
import { PHONES, type IPhone } from "./phones";

/** The background and the phone, with a hole where the recording shows through. */
function Stage({ device, screen, hasCamera }: IPhone) {
  const hole = `<path fill-rule="evenodd" d="M0 0H720V1280H0Z ${roundedRect(screen)}"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 1280">${hole}</svg>`;

  return (
    <div className="stage" style={{ mask: `url('data:image/svg+xml,${encodeURIComponent(svg)}')` }}>
      <div className="name">
        <svg viewBox="0 0 20 20">
          <rect x="1" y="4" width="4" height="12" rx="2" />
          <rect x="8" y="1" width="4" height="18" rx="2" fill="var(--accent)" />
          <rect x="15" y="4" width="4" height="12" rx="2" opacity="0.35" />
        </svg>
        {SITE.name}
      </div>
      <div
        className="device"
        style={{
          left: device.x,
          top: device.y,
          width: device.width,
          height: device.height,
          borderRadius: device.radius,
        }}
      />
      {hasCamera && <span className="camera" style={{ top: screen.y + 16 }} />}
    </div>
  );
}

function roundedRect({ x, y, width, height, radius }: IPhone["screen"]): string {
  const arc = (dx: number, dy: number) => `a${radius} ${radius} 0 0 1 ${dx} ${dy}`;
  const across = width - 2 * radius;
  const down = height - 2 * radius;

  return `M${x + radius} ${y}h${across}${arc(radius, radius)}v${down}${arc(-radius, radius)}h${-across}${arc(-radius, -radius)}v${-down}${arc(radius, -radius)}Z`;
}

interface ILayers {
  film: IFilm;
  wallpaper: string;
}

/** Everything that goes over the recordings. The script takes a picture of each piece. */
function Layers({ film, wallpaper }: ILayers) {
  return (
    <>
      <Stage {...PHONES[film.phone]} />
      {[...film.scenes, film.end].map(({ text }) => (
        <h1 key={text}>{text}</h1>
      ))}
      <div className="finger" />
      <div className="morning">
        <img src={wallpaper} alt="" />
        <LockScreen ratio={874 / 402} clock="regular" stretch={100} widgets="none" />
      </div>
    </>
  );
}

function draw(layers: ILayers) {
  createRoot(document.body).render(<Layers {...layers} />);
}

Object.assign(window, { draw });

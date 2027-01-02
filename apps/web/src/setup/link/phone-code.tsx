import { encode } from "uqr";

import { PHONE_CODE } from "../../content";
import { Fold } from "../../ui/fold";

interface IPhoneCode {
  address: string;
  /** The address logs the phone in. */
  isPrivate?: boolean;
}

/** Takes what's on a computer to the phone it's for. On a phone there's nothing to scan. */
export function PhoneCode(props: IPhoneCode) {
  const { address, isPrivate = false } = props;

  if (window.matchMedia("(pointer: coarse)").matches) return null;

  return (
    <Fold title={PHONE_CODE.title}>
      <div className="phone-code">
        <Dots address={address} />
        <p className="hint">{isPrivate ? PHONE_CODE.private : PHONE_CODE.lead}</p>
      </div>
    </Fold>
  );
}

function Dots({ address }: { address: string }) {
  const { data, size } = encode(address, { ecc: "L", border: 2 });
  const path = data
    .flatMap((row, y) => row.flatMap((isDark, x) => (isDark ? [`M${x} ${y}h1v1h-1z`] : [])))
    .join("");

  return (
    <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label={PHONE_CODE.label}>
      <path d={path} />
    </svg>
  );
}

import { createHash, generateKeyPairSync, randomBytes, sign, type KeyObject } from "node:crypto";

import { ORIGIN } from "./fixture";

const encode = (bytes: Uint8Array | string) => Buffer.from(bytes).toString("base64url");
const clientData = (type: string, challenge: string, origin: string) =>
  encode(JSON.stringify({ type, challenge, origin, crossOrigin: false }));

const KINDS = {
  [-7]: () => generateKeyPairSync("ec", { namedCurve: "P-256" }),
  [-257]: () => generateKeyPairSync("rsa", { modulusLength: 2048 }),
};

/** A passkey in software that answers challenges the way a phone does. */
export function passkey(algorithm: keyof typeof KINDS = -7) {
  const keys: { publicKey: KeyObject; privateKey: KeyObject } = KINDS[algorithm]();
  const id = encode(randomBytes(20));

  return {
    id,
    create: (challenge: string, origin = ORIGIN) => ({
      id,
      clientData: clientData("webauthn.create", challenge, origin),
      publicKey: encode(keys.publicKey.export({ type: "spki", format: "der" })),
      algorithm,
    }),
    get(challenge: string, { origin = ORIGIN, flags = 0b101, type = "webauthn.get" } = {}) {
      const data = clientData(type, challenge, origin);
      const host = createHash("sha256").update(new URL(origin).hostname).digest();
      const authenticatorData = Buffer.concat([host, Buffer.from([flags, 0, 0, 0, 0])]);
      const hash = createHash("sha256").update(Buffer.from(data, "base64url")).digest();

      return {
        id,
        clientData: data,
        authenticatorData: encode(authenticatorData),
        signature: encode(
          sign("sha256", Buffer.concat([authenticatorData, hash]), keys.privateKey),
        ),
      };
    },
  };
}

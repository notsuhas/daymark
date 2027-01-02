import { ACCOUNT, SITE } from "../content";

// The same kinds of keys as in `worker/live/login.ts`.
const ALGORITHMS = [-7, -257];

const encode = (bytes: ArrayBuffer) =>
  btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");

const decode = (text: string) =>
  Uint8Array.from(atob(text.replaceAll("-", "+").replaceAll("_", "/")), (char) =>
    char.charCodeAt(0),
  );

export const hasPasskeys = () => "PublicKeyCredential" in window;

/** Asks the device for a new passkey. Undefined when someone changes their mind. */
export async function newPasskey(challenge: string) {
  const credential = await navigator.credentials
    .create({
      publicKey: {
        challenge: decode(challenge),
        rp: { name: SITE.name },
        user: {
          id: crypto.getRandomValues(new Uint8Array(16)),
          name: ACCOUNT.name,
          displayName: ACCOUNT.name,
        },
        pubKeyCredParams: ALGORITHMS.map((alg) => ({ type: "public-key", alg })),
        // The device then remembers which site it's for, so nobody has to type a name.
        authenticatorSelection: { residentKey: "required", userVerification: "required" },
      },
    })
    .catch(() => undefined);

  if (!(credential instanceof PublicKeyCredential)) return undefined;

  const { response } = credential;
  const publicKey = response instanceof AuthenticatorAttestationResponse && response.getPublicKey();

  return publicKey
    ? {
        id: credential.id,
        clientData: encode(response.clientDataJSON),
        publicKey: encode(publicKey),
        algorithm: response.getPublicKeyAlgorithm(),
      }
    : undefined;
}

/** Proves that someone owns a passkey they made here before. */
export async function provePasskey(challenge: string) {
  const credential = await navigator.credentials
    .get({
      publicKey: {
        challenge: decode(challenge),
        userVerification: "required",
      },
    })
    .catch(() => undefined);

  if (!(credential instanceof PublicKeyCredential)) return undefined;

  const { response } = credential;

  return response instanceof AuthenticatorAssertionResponse
    ? {
        id: credential.id,
        clientData: encode(response.clientDataJSON),
        authenticatorData: encode(response.authenticatorData),
        signature: encode(response.signature),
      }
    : undefined;
}

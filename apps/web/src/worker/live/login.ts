import type { IBindings } from "../photos";

/** What a browser proves with a passkey. All of it is base64url, as browsers write it in JSON. */
interface IProof {
  id: string;
  clientData: string;
  authenticatorData: string;
  signature: string;
}

interface INewPasskey {
  id: string;
  clientData: string;
  /** In the SPKI format, from `getPublicKey()`. */
  publicKey: string;
  algorithm: number;
}

interface ILogin {
  publicKey: string;
  algorithm: number;
  /** The private key of the wallpaper that this passkey opens. */
  key: string;
}

const SECRET = "secret";
const CHALLENGE_MS = 300_000;
const ES256 = -7;
const RS256 = -257;
/** Somebody is there, and the device checked that it's the owner. */
const PRESENT_AND_VERIFIED = 0b101;
const FLAGS_AT = 32;

const bytesOf = (text: string) => Uint8Array.from(Buffer.from(text, "base64url"));
const textOf = (bytes: ArrayBuffer | Uint8Array<ArrayBuffer>) =>
  Buffer.from(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes)).toString("base64url");
const sha256 = async (bytes: Uint8Array<ArrayBuffer>) =>
  new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));

async function loginPlace(id: string): Promise<string> {
  return `login/${textOf(await sha256(bytesOf(id)))}`;
}

/** A challenge signs its own time, so nothing has to be stored until a passkey answers it. */
export async function newChallenge(env: IBindings, now: number): Promise<string> {
  const body = `${now}.${crypto.randomUUID()}`;

  return Buffer.from(`${body}.${await stamp(body, env)}`).toString("base64url");
}

/** The login to store for a new passkey, or undefined when it isn't one from this site. */
export async function readPasskey(
  value: unknown,
  key: string,
  site: string,
  env: IBindings,
): Promise<{ place: string; login: ILogin } | undefined> {
  if (!hasText<INewPasskey>(value, ["id", "clientData", "publicKey"])) return undefined;

  const { id, clientData, publicKey, algorithm } = value;
  const isFresh = await answers(clientData, { type: "webauthn.create", site }, env);

  if (!isFresh || (algorithm !== ES256 && algorithm !== RS256)) return undefined;

  // Fails for anything that isn't a public key.
  await importKey(publicKey, algorithm);

  return { place: await loginPlace(id), login: { publicKey, algorithm, key } };
}

/** The wallpaper key behind a passkey, or undefined when the proof is wrong. */
export async function openLogin(
  value: unknown,
  site: string,
  env: IBindings,
): Promise<string | undefined> {
  if (!hasText<IProof>(value, ["id", "clientData", "authenticatorData", "signature"]))
    return undefined;
  if (!(await answers(value.clientData, { type: "webauthn.get", site }, env))) return undefined;

  const stored = await env.STORAGE.get(await loginPlace(value.id));

  if (!stored) return undefined;

  const login: ILogin = JSON.parse(await stored.text());
  const data = bytesOf(value.authenticatorData);
  const host = await sha256(new TextEncoder().encode(new URL(site).hostname));
  const isHere = host.every((byte, i) => byte === data[i]);
  const isOwner = ((data[FLAGS_AT] ?? 0) & PRESENT_AND_VERIFIED) === PRESENT_AND_VERIFIED;

  if (!isHere || !isOwner) return undefined;

  const signed = Uint8Array.from([...data, ...(await sha256(bytesOf(value.clientData)))]);
  const isEc = login.algorithm === ES256;
  const isSigned = await crypto.subtle.verify(
    isEc ? { name: "ECDSA", hash: "SHA-256" } : "RSASSA-PKCS1-v1_5",
    await importKey(login.publicKey, login.algorithm),
    isEc ? rawSignature(bytesOf(value.signature)) : bytesOf(value.signature),
    signed,
  );

  return isSigned ? login.key : undefined;
}

function importKey(publicKey: string, algorithm: number): Promise<CryptoKey> {
  const kind =
    algorithm === ES256
      ? { name: "ECDSA", namedCurve: "P-256" }
      : { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" };

  return crypto.subtle.importKey("spki", bytesOf(publicKey), kind, false, ["verify"]);
}

/** Passkeys wrap the two numbers of a signature in DER, and Web Crypto wants them bare. */
function rawSignature(der: Uint8Array): Uint8Array<ArrayBuffer> {
  const raw = new Uint8Array(64);
  let at = 2;

  for (const end of [32, 64]) {
    const length = der[at + 1] ?? 0;
    const number = der.subarray(at + 2, at + 2 + length);
    const digits = number.subarray(Math.max(0, number.length - 32));

    raw.set(digits, end - digits.length);
    at += 2 + length;
  }

  return raw;
}

async function answers(
  clientData: string,
  wanted: { type: string; site: string },
  env: IBindings,
): Promise<boolean> {
  const { type, origin, challenge }: Record<string, unknown> = JSON.parse(
    Buffer.from(bytesOf(clientData)).toString(),
  );

  if (type !== wanted.type || origin !== wanted.site || typeof challenge !== "string") return false;

  const [time = "", nonce = "", mark = ""] = Buffer.from(bytesOf(challenge)).toString().split(".");
  const age = Date.now() - Number(time);

  return age >= 0 && age < CHALLENGE_MS && mark === (await stamp(`${time}.${nonce}`, env));
}

async function stamp(text: string, env: IBindings): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    bytesOf(await secretOf(env)),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );

  return textOf(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(text)));
}

/** Made on first use and kept in storage, so hosting a copy needs no extra setup. */
async function secretOf(env: IBindings): Promise<string> {
  const stored = await env.STORAGE.get(SECRET);

  if (stored) return stored.text();

  const secret = textOf(crypto.getRandomValues(new Uint8Array(32)));
  const isFirst = await env.STORAGE.put(SECRET, secret, { onlyIf: { etagDoesNotMatch: "*" } });

  return isFirst ? secret : ((await env.STORAGE.get(SECRET))?.text() ?? secret);
}

function hasText<TValue extends object>(
  value: unknown,
  names: readonly (keyof TValue & string)[],
): value is TValue {
  if (typeof value !== "object" || value === null) return false;

  const fields = new Map<string, unknown>(Object.entries(value));

  return names.every((name) => typeof fields.get(name) === "string");
}

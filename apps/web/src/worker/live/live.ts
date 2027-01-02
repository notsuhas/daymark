import { formatDay, parseDay, readRecord, turnOf } from "@daymark/core";

import { kernel } from "../codec";
import { newId, type IBindings } from "../photos";
import { quoteFor } from "../quotes";
import { problem, todayFor, wallpaper } from "../responses";
import { bodyOf, fieldOf } from "./body";
import { designOf, designsIn, noteIn } from "./input";
import { newChallenge, openLogin, readPasskey } from "./login";
import { answer, change, gone, idOf, pathOf, placeOf, read, show, type ISaved } from "./saved";

const LIVE_PATH = /^\/w\/([0-9a-f]{32})\.png$/;
const KEY = /^Bearer ([0-9a-f]{32})$/;
const MAX_DAYS = 4000;

/** Makes a wallpaper together with the passkey that opens it. */
export async function createLive(request: Request, env: IBindings): Promise<Response> {
  if (!(await isAllowed(request, env))) return busy();

  const body = await bodyOf(request);
  const designs = designsIn(body);

  if (designs instanceof Response) return designs;

  const key = newId();
  const site = new URL(request.url).origin;
  const passkey = await readPasskey(fieldOf(body, "passkey"), key, site, env).catch(
    () => undefined,
  );

  if (!passkey) return problem(400, "This passkey can't be used.", "passkey");

  const { place, login } = passkey;
  const isNew = await env.STORAGE.put(place, JSON.stringify(login), {
    onlyIf: { etagDoesNotMatch: "*" },
  });

  // Nobody can take over a login by sending its name with another key.
  if (!isNew) return problem(409, "This passkey already has a wallpaper.", "passkey");

  const id = await idOf(key);
  const saved: ISaved = { designs, days: {}, login: place };

  await env.STORAGE.put(placeOf(id), JSON.stringify(saved));

  return answer({ key, path: pathOf(id) }, 201);
}

/** GET starts a login with a challenge, and POST trades the answer for the private key. */
export async function logIn(request: Request, env: IBindings): Promise<Response> {
  if (request.method === "GET") return answer({ challenge: await newChallenge(env, Date.now()) });
  if (request.method !== "POST") return problem(404, "Nothing lives at this address.");
  if (!(await isAllowed(request, env))) return busy();

  const site = new URL(request.url).origin;
  const key = await openLogin(await bodyOf(request), site, env).catch(() => undefined);

  return key ? answer({ key }) : problem(401, "This passkey doesn't open a wallpaper here.");
}

async function isAllowed(request: Request, env: IBindings): Promise<boolean> {
  const caller = request.headers.get("cf-connecting-ip") ?? "unknown";

  return (await env.LOGINS.limit({ key: caller })).success;
}

const busy = () => problem(429, "Too many tries. Wait a minute and try again.");

/** Everything that needs the private key: reading, changing and deleting a wallpaper. */
export async function ownLive(url: URL, request: Request, env: IBindings): Promise<Response> {
  const key = KEY.exec(request.headers.get("authorization") ?? "")?.[1];

  if (!key) return problem(401, "This needs the private key of a wallpaper.");

  const id = await idOf(key);

  if (url.pathname === "/api/wallpaper/days" && request.method === "PUT") {
    return noteDay(id, request, env);
  }
  if (url.pathname !== "/api/wallpaper") return problem(404, "Nothing lives at this address.");

  if (request.method === "DELETE") {
    const saved = await read(id, env);

    if (saved) await env.STORAGE.delete(saved.data.login);

    await env.STORAGE.delete(placeOf(id));

    return new Response(null, { status: 204 });
  }

  if (request.method === "PUT") {
    const designs = designsIn(await bodyOf(request));

    return designs instanceof Response
      ? designs
      : change(id, env, (saved) => ({ ...saved, designs }));
  }

  const saved = await read(id, env);

  return saved ? show(id, saved.data) : gone();
}

export async function liveWallpaper(request: Request, env: IBindings): Promise<Response> {
  const id = LIVE_PATH.exec(new URL(request.url).pathname)?.[1];
  const saved = id && (await read(id, env));

  if (!saved) return gone();
  if (request.method === "HEAD") return wallpaper(null);

  const designs = saved.data.designs.flatMap(designOf);
  const [first] = designs;

  if (!first) return gone();

  const today = todayFor(first, request);
  const design = turnOf(designs, today) ?? first;
  const quote = await quoteFor(design, today, env.QUOTES);

  return wallpaper([
    kernel.drawFlat(design, today, { quote, record: readRecord(saved.data.days) }),
  ]);
}

async function noteDay(id: string, request: Request, env: IBindings): Promise<Response> {
  const body = await bodyOf(request);
  const note = noteIn(body);

  if (note instanceof Response) return note;

  const given = fieldOf(body, "day");
  const day = typeof given === "string" ? parseDay(given) : undefined;

  if (given !== undefined && day === undefined)
    return problem(400, "Dates look like 2027-01-02.", "day");

  return change(id, env, (saved) => {
    const [first] = saved.designs.flatMap(designOf);
    const date = formatDay(day ?? (first ? todayFor(first, request) : 0));
    const { [date]: before, ...others } = saved.days;
    // JSON leaves out what is undefined, so clearing a note removes it.
    const after = { ...before, ...note };
    const isEmpty = after.result === undefined && after.distance === undefined;

    if (!before && Object.keys(others).length >= MAX_DAYS) return undefined;

    return { ...saved, days: isEmpty ? others : { ...others, [date]: after } };
  });
}

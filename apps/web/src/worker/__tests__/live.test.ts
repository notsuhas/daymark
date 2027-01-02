import "../worker-configuration.d.ts";
import { expect, setSystemTime, test } from "bun:test";

import { expectPng, fixture } from "./support/fixture";
import { passkey } from "./support/passkey";

const LOOK = "w=400&h=868&tz=Asia/Kolkata";
const WINS = `cal=year&track=wins&${LOOK}`;
const LIFE = `cal=life&born=2000-02-29&${LOOK}`;

const json = (method: string, body: unknown, key?: string): RequestInit => ({
  method,
  body: JSON.stringify(body),
  headers: key ? { authorization: `Bearer ${key}` } : {},
});

async function opened(designs = [WINS]) {
  const site = fixture();
  const device = passkey();
  const challenge = async () => {
    const { challenge: text }: { challenge: string } = await (
      await site.fetch("/api/login")
    ).json();

    return text;
  };
  const created = await site.fetch(
    "/api/wallpapers",
    json("POST", { designs, passkey: device.create(await challenge()) }),
  );
  const { key, path }: { key: string; path: string } = await created.json();
  const own = (method: string, body?: unknown, place = "") =>
    site.fetch(
      `/api/wallpaper${place}`,
      body ? json(method, body, key) : { method, headers: { authorization: `Bearer ${key}` } },
    );
  const picture = async () => Buffer.from(await (await site.fetch(path)).arrayBuffer());

  return { ...site, device, challenge, key, path, own, picture };
}

test("a wallpaper changes behind a link that stays the same", async () => {
  const { fetch, path, own, picture } = await opened();

  await expectPng(await fetch(path), 1);

  const before = await picture();
  const noted = await own("PUT", { day: "2026-12-31", result: "win", distance: 6.2 }, "/days");

  expect(await noted.json()).toMatchObject({
    path,
    days: { "2026-12-31": { result: "win", distance: 6.2 } },
  });

  expect((await own("PUT", { designs: [LIFE] })).status).toBe(200);
  expect((await picture()).equals(before)).toBe(false);
  // A new design keeps the notes.
  expect(await (await own("GET")).json()).toMatchObject({
    designs: [expect.stringContaining("cal=life")],
    days: { "2026-12-31": { result: "win" } },
  });
});

test("several designs take turns every midnight", async () => {
  const { picture } = await opened([WINS, LIFE]);
  const on = async (time: string) => {
    setSystemTime(new Date(time));

    return picture();
  };

  try {
    const first = await on("2027-01-10T12:00:00Z");

    expect((await on("2027-01-10T18:00:00Z")).equals(first)).toBe(true);
    // Midnight in the time zone of the design.
    const second = await on("2027-01-10T18:31:00Z");

    expect(second.equals(first)).toBe(false);
  } finally {
    setSystemTime();
  }
});

test("a note can be changed and cleared, and a wrong one is refused", async () => {
  const { own } = await opened();
  const note = async (body: unknown) => (await own("PUT", body, "/days")).json();
  const day = "2027-01-02";

  await note({ day, result: "loss", distance: 3 });
  expect(await note({ day, result: "win" })).toMatchObject({
    days: { [day]: { result: "win", distance: 3 } },
  });
  await note({ day, result: null });
  expect(await note({ day, distance: null })).toMatchObject({ days: {} });
  expect(await (await own("GET")).text()).not.toContain(day);

  for (const wrong of [{ day: "soon" }, { result: "draw" }, { distance: -1 }, { distance: "6" }])
    expect((await own("PUT", wrong, "/days")).status).toBe(400);
});

test("two devices that save at the same moment both keep their notes", async () => {
  const { own } = await opened();

  await Promise.all([
    own("PUT", { day: "2027-01-01", result: "win" }, "/days"),
    own("PUT", { day: "2027-01-02", distance: 5 }, "/days"),
  ]);

  expect(await (await own("GET")).json()).toMatchObject({
    days: { "2027-01-01": { result: "win" }, "2027-01-02": { distance: 5 } },
  });
});

test.each([-7, -257] as const)("a passkey of kind %i opens its wallpaper", async (algorithm) => {
  const { fetch, challenge } = await opened();
  const device = passkey(algorithm);
  const made = await fetch(
    "/api/wallpapers",
    json("POST", { designs: [LIFE], passkey: device.create(await challenge()) }),
  );
  const { key }: { key: string } = await made.json();
  const login = await fetch("/api/login", json("POST", device.get(await challenge())));

  expect(await login.json()).toEqual({ key });
});

test("a wrong, old or borrowed proof opens nothing", async () => {
  const { fetch, device, challenge } = await opened();
  const fresh = await challenge();
  const tries = [
    device.get(fresh, { origin: "https://evil.test" }),
    device.get(fresh, { flags: 0b001 }),
    device.get(fresh, { type: "webauthn.create" }),
    device.get(Buffer.from(`${Date.now()}.made-up.mark`).toString("base64url")),
    { ...passkey().get(fresh), id: device.id },
    { ...device.get(fresh), signature: "" },
    {},
  ];

  for (const proof of tries)
    expect((await fetch("/api/login", json("POST", proof))).status).toBe(401);

  setSystemTime(new Date(Date.now() + 301_000));

  try {
    expect((await fetch("/api/login", json("POST", device.get(fresh)))).status).toBe(401);
  } finally {
    setSystemTime();
  }
});

test("nobody can take over the login of someone else", async () => {
  const { fetch, device, challenge, key } = await opened();
  const thief = { ...passkey().create(await challenge()), id: device.id };
  const taken = await fetch("/api/wallpapers", json("POST", { designs: [LIFE], passkey: thief }));

  expect(taken.status).toBe(409);

  const login = await fetch("/api/login", json("POST", device.get(await challenge())));

  expect(await login.json()).toEqual({ key });
});

test("the phone's link doesn't open the wallpaper for changes", async () => {
  const { fetch, path, photos, key } = await opened();
  const id = /[0-9a-f]{32}/.exec(path)?.[0];

  expect((await fetch("/api/wallpaper")).status).toBe(401);
  expect((await fetch("/api/wallpaper", json("PUT", { designs: [LIFE] }, id))).status).toBe(404);
  // The wallpaper itself is stored without its key.
  expect(JSON.stringify([...photos].filter(([place]) => place === `live/${id}`))).not.toContain(
    key,
  );
});

test("deleting a wallpaper also deletes its login and notes", async () => {
  const { fetch, path, own, photos } = await opened();

  expect((await own("DELETE")).status).toBe(204);
  expect((await fetch(path)).status).toBe(404);
  expect([...photos.keys()]).toEqual(["secret"]);
});

test("a wallpaper needs valid designs and a passkey", async () => {
  const { fetch, challenge, own } = await opened();
  const create = async (designs: unknown, origin?: string) =>
    (
      await fetch(
        "/api/wallpapers",
        json("POST", { designs, passkey: passkey().create(await challenge(), origin) }),
      )
    ).status;

  expect(await create([])).toBe(400);
  expect(await create(Array.from({ length: 8 }, () => WINS))).toBe(400);
  expect(await create(["cal=life"])).toBe(400);
  expect(await create([WINS], "https://evil.test")).toBe(400);
  expect((await own("PUT", { designs: ["cal=goal"] })).status).toBe(400);
});

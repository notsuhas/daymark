import { $, write } from "bun";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const ATTEMPTS = 5;
const KEYS = ["WFWorkflowActions", "WFWorkflowImportQuestions", "WFWorkflowTriggers"];

const script = (name: string): string => `
folder=$(mktemp -d "$HOME/.daymark-sign.XXXXXX")
trap 'rm -rf "$folder"' EXIT
cat > "$folder/${name}.shortcut"
shortcuts sign --mode anyone --input "$folder/${name}.shortcut" --output "$folder/signed.shortcut" >&2
cat "$folder/signed.shortcut"`;

const contents = (file: string): Promise<string[]> =>
  Promise.all(
    KEYS.map((key) => $`plutil -extract ${key} xml1 -o - ${file}`.nothrow().quiet().text()),
  );

/** Opens a signed file, which is an Apple archive behind a certificate, and returns the shortcut. */
async function open(signed: string, folder: string): Promise<string> {
  const CERTIFICATES = 12;
  const file = Buffer.from(await Bun.file(signed).arrayBuffer());
  const header = file.subarray(CERTIFICATES, CERTIFICATES + file.readUInt32LE(8));
  const path = (name: string): string => join(folder, name);

  await write(path("header.plist"), header);
  const leaf =
    await $`plutil -extract SigningCertificateChain.0 raw ${path("header.plist")}`.text();

  await write(path("leaf.der"), Buffer.from(leaf, "base64"));
  await $`openssl x509 -inform der -in ${path("leaf.der")} -noout -pubkey > ${path("key.pem")}`;
  await $`aea decrypt -i ${signed} -o ${path("x.aar")} -sign-pub ${path("key.pem")}`.quiet();
  await $`aa extract -i ${path("x.aar")} -d ${folder}`.quiet();

  return path("Shortcut.wflow");
}

/** Has Apple sign a shortcut, on this Mac or on `host`, and returns the signed file. */
export async function sign(shortcut: string, host?: string): Promise<ArrayBuffer> {
  const folder = await mkdtemp(join(tmpdir(), "daymark-shortcut-"));
  const unsigned = join(folder, "unsigned.shortcut");
  const signed = join(folder, "signed.shortcut");
  let problem = "";

  try {
    await write(unsigned, shortcut);
    await $`plutil -convert binary1 ${unsigned}`;
    const before = await contents(unsigned);

    // `shortcuts sign` sometimes fails with "The file doesn’t exist" and works the next time. Two at
    // once can also swap files of the same name without an error, so each gets its own name.
    for (let attempt = 0; attempt < ATTEMPTS; attempt += 1) {
      const run = script(crypto.randomUUID());
      const input = Bun.file(unsigned);
      const result = await (host ? $`ssh ${host} ${run} < ${input}` : $`bash -c ${run} < ${input}`)
        .nothrow()
        .quiet();

      if (result.stdout.byteLength === 0) {
        problem = result.stderr.toString().trim();
        continue;
      }
      await write(signed, result.stdout);
      const after = await open(signed, folder).then(contents);
      const changed = KEYS.filter((_, index) => before[index] !== after[index]);

      if (changed.length === 0) return await Bun.file(signed).arrayBuffer();
      problem = `Signing changed ${changed.join(" and ")}. macOS 26 drops automations, so use 27.`;
    }
    throw new Error(problem);
  } finally {
    await rm(folder, { recursive: true });
  }
}

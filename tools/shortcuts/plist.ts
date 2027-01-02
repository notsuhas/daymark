export type TPlist = string | number | boolean | Date | TPlist[] | { [key: string]: TPlist };

const escaped = (text: string): string =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

function element(value: TPlist): string {
  if (typeof value === "string") return `<string>${escaped(value)}</string>`;
  if (typeof value === "boolean") return value ? "<true/>" : "<false/>";
  if (typeof value === "number") {
    return Number.isInteger(value) ? `<integer>${value}</integer>` : `<real>${value}</real>`;
  }
  if (value instanceof Date) return `<date>${value.toISOString().slice(0, 19)}Z</date>`;
  if (Array.isArray(value)) return `<array>${value.map(element).join("")}</array>`;

  const entries = Object.entries(value).map(
    ([key, item]) => `<key>${escaped(key)}</key>${element(item)}`,
  );

  return `<dict>${entries.join("")}</dict>`;
}

export const plist = (value: TPlist): string =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<plist version="1.0">${element(value)}</plist>\n`;

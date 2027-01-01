import { Glyph, type TGlyph } from "../icons/glyphs";
import { IOS } from "../words";

const TILES: readonly { glyph: TGlyph; ground: string }[] = [
  { glyph: "sun", ground: "linear-gradient(135deg, #f8b13c, #f78c00)" },
  { glyph: "note", ground: "linear-gradient(135deg, #b87ee8, #9a4fd8)" },
  { glyph: "arrow", ground: "linear-gradient(135deg, #58c9dd, #25a5c2)" },
  { glyph: "clock", ground: "linear-gradient(135deg, #ff6b84, #f0385a)" },
];

/** The list that Shortcuts opens with. */
export function Library() {
  return (
    <div className="ios">
      <div className="bar">
        <span className="round">
          <Glyph name="back" />
        </span>
        <span className="round">
          <Glyph name="dots" />
        </span>
      </div>
      <h1>{IOS.library}</h1>
      <div className="tiles">
        {TILES.map(({ glyph, ground }, at) => (
          <div key={glyph} style={{ background: ground }}>
            <Glyph name={glyph} size={24} />
            {IOS.samples[at]}
          </div>
        ))}
      </div>
      <span className="round add" data-at="plus">
        <Glyph name="plus" size={26} />
      </span>
    </div>
  );
}

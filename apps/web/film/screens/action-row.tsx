import { Badge, Glyph, type TGlyph } from "../icons/glyphs";

export function ActionRow(props: {
  name: string;
  glyph: TGlyph;
  color: string;
  at?: string | undefined;
}) {
  const { name, glyph, color, at } = props;

  return (
    <div className="row" data-at={at}>
      <Badge name={glyph} color={color} />
      <b>{name}</b>
      <span className="about">
        <Glyph name="info" size={19} weight={1.8} />
      </span>
    </div>
  );
}

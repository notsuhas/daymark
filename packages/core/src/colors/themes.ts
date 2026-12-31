/** Four colors make a wallpaper: the ground, and a mark that is lived, today or still ahead. */
interface IColors {
  ground: string;
  lived: string;
  today: string;
  ahead: string;
  /** The text that isn't in the color of a mark. */
  ink: string;
}

export interface ITheme extends IColors {
  id: "classic" | "mono" | "mint" | "ocean";
}

const SHARED = { ground: "1a1a1a", ink: "888888" };

export const THEMES: readonly [ITheme, ...ITheme[]] = [
  { ...SHARED, id: "classic", lived: "ffffff", today: "f56b3f", ahead: "404040" },
  { ...SHARED, id: "mono", lived: "ffffff", today: "ffffff", ahead: "3a3a3a" },
  { ...SHARED, id: "mint", lived: "d8f3e6", today: "3ddc97", ahead: "2f3b36" },
  { ...SHARED, id: "ocean", lived: "dbe9ff", today: "4c8dff", ahead: "2c3444" },
];

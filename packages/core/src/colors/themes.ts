/** Four colors make a wallpaper: the ground, and a mark that is lived, today or still ahead. */
interface IColors {
  ground: string;
  lived: string;
  today: string;
  ahead: string;
}

export interface ITheme extends IColors {
  id: string;
  name: string;
  isLight?: boolean;
}

export const THEMES: readonly [ITheme, ...ITheme[]] = [
  {
    id: "harbor",
    name: "Harbor",
    ground: "0a1420",
    lived: "dbe7ee",
    today: "ffc53d",
    ahead: "314a60",
  },
  { id: "kelp", name: "Kelp", ground: "0b1a14", lived: "a9d6b4", today: "ff8f6b", ahead: "1f3a2e" },
  { id: "plum", name: "Plum", ground: "1a0e1f", lived: "e3b9e6", today: "8ff0d2", ahead: "3b2444" },
  {
    id: "brick",
    name: "Brick",
    ground: "7c2418",
    lived: "ffe3d1",
    today: "ffd23f",
    ahead: "9c4030",
  },
  {
    id: "chart",
    name: "Sea chart",
    ground: "dfeaf0",
    lived: "17405c",
    today: "e0367a",
    ahead: "b4cbd8",
    isLight: true,
  },
  {
    id: "carbon",
    name: "Carbon",
    ground: "000000",
    lived: "f2f2f2",
    today: "3ddc97",
    ahead: "2c2c2c",
  },
];

interface IBox {
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
}

export interface IPhone {
  device: IBox;
  screen: IBox;
  /** Recordings on Android leave out the camera. */
  hasCamera: boolean;
}

/** The phones around the recordings, in a picture of 720 by 1280. */
export const PHONES: Readonly<Record<"iphone" | "android", IPhone>> = {
  iphone: {
    device: { x: 126, y: 264, width: 468, height: 986, radius: 78 },
    screen: { x: 140, y: 278, width: 440, height: 957, radius: 64 },
    hasCamera: false,
  },
  android: {
    device: { x: 134, y: 264, width: 452, height: 985, radius: 56 },
    screen: { x: 146, y: 276, width: 428, height: 961, radius: 45 },
    hasCamera: true,
  },
};

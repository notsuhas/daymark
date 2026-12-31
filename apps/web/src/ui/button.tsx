import { Button as Root, type ButtonProps } from "@ui-sdk/react/button";

export type TButtonVariant = "primary" | "secondary" | "ghost";
export type TButtonSize = "m" | "l";

interface ILook {
  variant?: TButtonVariant;
  size?: TButtonSize;
  className?: string | undefined;
}

/** For links and buttons that aren't drawn by UI SDK. */
export function lookOf(look: ILook): string {
  const { variant = "primary", size = "m", className = "" } = look;

  return `ui-button ui-button-${variant} ui-button-${size} ${className}`.trimEnd();
}

export function Button(props: Omit<ButtonProps, "className"> & ILook) {
  const { variant = "primary", size = "m", className, ...button } = props;

  return <Root {...button} className={lookOf({ variant, size, className })} />;
}

import { Button as Root, type ButtonProps } from "@ui-sdk/react/button";
import type { ComponentProps } from "react";

export type TButtonVariant = "primary" | "secondary" | "ghost";
export type TButtonSize = "m" | "l";

interface ILook {
  variant?: TButtonVariant;
  size?: TButtonSize;
  className?: string | undefined;
}

function lookOf(look: ILook): string {
  const { variant = "primary", size = "m", className = "" } = look;

  return `ui-button ui-button-${variant} ui-button-${size} ${className}`.trimEnd();
}

export function Button(props: Omit<ButtonProps, "className"> & ILook) {
  const { variant = "primary", size = "m", className, ...button } = props;

  return <Root {...button} className={lookOf({ variant, size, className })} />;
}

export function ButtonLink(props: ComponentProps<"a"> & ILook) {
  const { variant = "primary", size = "m", className, children, ...link } = props;

  return (
    <a {...link} className={lookOf({ variant, size, className })}>
      {children}
    </a>
  );
}

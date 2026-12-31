import { Drawer, DrawerBackdrop, DrawerContent } from "@ui-sdk/react/drawer";
import { useRef, type PointerEvent, type ReactNode, type Ref } from "react";

/** Seconds. Leaving is quicker than arriving. */
const OPENING = 0.32;
const CLOSING = 0.22;

interface IPanel {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  /** Names the panel for screen readers. */
  label: string;
  children: ReactNode;
  /** Stays in place above the part that scrolls. */
  header?: ReactNode;
  /** A list leaves more of what's behind it in view. */
  size?: "page" | "list";
  /** Matches what gets focus once the panel closes. Without it, that's whatever had focus before. */
  returnTo?: string;
  /** The part that scrolls. */
  scrollRef?: Ref<HTMLDivElement>;
}

/** Drags that start here belong to the element itself, never to the panel. */
function keepOwnDrag(event: PointerEvent) {
  const owner = event.target instanceof Element && event.target.closest("[data-no-drag]");

  if (owner) owner.setAttribute("data-drawer-no-drag", "");
}

/** A sheet docked to the bottom of the window. Escape, the backdrop or a drag down closes it. */
export function Panel(props: IPanel) {
  const { isOpen, onOpenChange, label, children, header, size = "page" } = props;
  const { returnTo = "trigger", scrollRef } = props;
  const content = useRef<HTMLDivElement>(null);

  const focusHeading = () => {
    const heading = content.current?.querySelector<HTMLElement>("h1, h2, h3");

    heading?.setAttribute("tabindex", "-1");

    return heading ?? content.current;
  };

  return (
    <Drawer
      open={isOpen}
      onOpenChange={(next) => onOpenChange(next)}
      driver="pointer"
      physics={{ response: isOpen ? OPENING : CLOSING, dampingRatio: 1 }}
    >
      <DrawerBackdrop className="ui-panel-backdrop" data-size={size} />
      <DrawerContent
        ref={content}
        className="ui-panel"
        data-size={size}
        aria-label={label}
        initialFocus={focusHeading}
        finalFocus={returnTo}
        onPointerDownCapture={keepOwnDrag}
      >
        <div className="ui-grip" aria-hidden="true" />
        {header}
        <div className="ui-panel-scroll" ref={scrollRef}>
          {children}
        </div>
      </DrawerContent>
    </Drawer>
  );
}

import { useEffect, useState } from "react";

import type { SetupPanel } from "./setup-panel";

/**
 * The panel is most of the site's code, so it loads after the home page has appeared. If that
 * fails, opening the panel tries again.
 */
export function useSetupPanel(isOpen: boolean) {
  const [loaded, setLoaded] = useState<{ Panel: typeof SetupPanel }>();
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    if (loaded) return;

    import("./setup-panel").then(
      (module) => setLoaded({ Panel: module.SetupPanel }),
      () => setHasFailed(true),
    );
  }, [isOpen, loaded]);

  return { Panel: loaded?.Panel, isMissing: isOpen && !loaded && hasFailed };
}

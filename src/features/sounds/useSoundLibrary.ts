import { useEffect, useState } from "react";
import { loadSoundLibrary } from "./manifest";
import type { SoundLibrary } from "./types";

type LoadState =
  | { status: "loading"; library: null; error: null }
  | { status: "ready"; library: SoundLibrary; error: null }
  | { status: "error"; library: null; error: string };

const INITIAL: LoadState = { status: "loading", library: null, error: null };

/** Load the sound library once on mount, exposing loading/error/ready states. */
export function useSoundLibrary(): LoadState {
  const [state, setState] = useState<LoadState>(INITIAL);

  useEffect(() => {
    const controller = new AbortController();

    loadSoundLibrary(controller.signal)
      .then((library) =>
        setState({ status: "ready", library, error: null }),
      )
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const message =
          error instanceof Error ? error.message : "Unknown error";
        setState({ status: "error", library: null, error: message });
      });

    return () => controller.abort();
  }, []);

  return state;
}

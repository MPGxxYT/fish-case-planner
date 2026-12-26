import { useEffect } from "react";

// Keeps the screen on while the component is mounted. The browser drops the
// lock whenever the page is hidden, so it is asked for again on return.
// Does nothing where the browser lacks it or the page isn't on HTTPS.
export function useWakeLock() {
  useEffect(() => {
    if (!navigator.wakeLock) return;
    let lock = null;
    let done = false;
    const request = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const next = await navigator.wakeLock.request("screen");
        if (done) next.release();
        else lock = next;
      } catch { /* refused, e.g. low battery */ }
    };
    request();
    document.addEventListener("visibilitychange", request);
    return () => {
      done = true;
      document.removeEventListener("visibilitychange", request);
      lock?.release();
    };
  }, []);
}

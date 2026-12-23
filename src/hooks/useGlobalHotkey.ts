import { useEffect, useRef, useState } from "react";
import { isRegistered, register, unregister } from "@tauri-apps/plugin-global-shortcut";
import { useDhikrStore } from "../store/useDhikrStore";

export interface GlobalHotkeyStatus {
  isActive: boolean;
  error: string | null;
}

export function useGlobalHotkey(): GlobalHotkeyStatus {
  const hotkey = useDhikrStore((s) => s.hotkey);
  const hotkeyEnabled = useDhikrStore((s) => s.hotkeyEnabled);
  const isHydrated = useDhikrStore((s) => s.isHydrated);

  const [isActive, setIsActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const queueRef = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    if (!isHydrated) return;

    let cancelled = false;
    const activeHotkey = hotkey;

    const syncShortcut = async () => {
      try {
        const alreadyRegistered = await isRegistered(activeHotkey);

        if (!hotkeyEnabled) {
          if (alreadyRegistered) {
            await unregister(activeHotkey);
          }
          if (!cancelled) {
            setIsActive(false);
            setError(null);
          }
          return;
        }

        if (alreadyRegistered) {
          await unregister(activeHotkey);
        }

        if (cancelled) return;

        await register(activeHotkey, (event) => {
          if (event.state === "Pressed") {
            useDhikrStore.getState().incrementActive();
          }
        });

        if (!cancelled) {
          setIsActive(true);
          setError(null);
        }
      } catch (err) {
        console.warn("Global kısayol ayarlanamadı:", err);
        if (!cancelled) {
          setIsActive(false);
          setError(
            "Kısayol kaydedilemedi (başka bir uygulama kullanıyor olabilir veya masaüstü ortamı dışında).",
          );
        }
      }
    };

    queueRef.current = queueRef.current.then(syncShortcut);

    return () => {
      cancelled = true;
      queueRef.current = queueRef.current.then(async () => {
        try {
          if (await isRegistered(activeHotkey)) {
            await unregister(activeHotkey);
          }
        } catch {
          // Ignore teardown errors when not running in Tauri runtime
        }
      });
    };
  }, [hotkey, hotkeyEnabled, isHydrated]);

  return { isActive, error };
}

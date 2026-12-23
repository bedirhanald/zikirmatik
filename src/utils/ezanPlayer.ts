import { getCustomEzanBlob } from "./customEzanDb";

const DEFAULT_EZAN_URL = "/audio/ezan.ogg";

let activeAudio: HTMLAudioElement | null = null;
let activeObjectUrl: string | null = null;
let stateListener: ((playing: boolean) => void) | null = null;

function notify(playing: boolean) {
  stateListener?.(playing);
}

function cleanupCurrent() {
  if (activeAudio) {
    activeAudio.pause();
    activeAudio.currentTime = 0;
    activeAudio.src = "";
    activeAudio = null;
  }
  if (activeObjectUrl) {
    URL.revokeObjectURL(activeObjectUrl);
    activeObjectUrl = null;
  }
}

export function setEzanPlayingListener(listener: (playing: boolean) => void) {
  stateListener = listener;
}

export function isEzanCurrentlyPlaying(): boolean {
  return Boolean(activeAudio && !activeAudio.paused);
}

export function setEzanPlaybackVolume(volume: number) {
  if (activeAudio) {
    activeAudio.volume = Math.max(0.05, Math.min(1, volume));
  }
}

export function stopEzanAudio() {
  cleanupCurrent();
  notify(false);
}

/**
 * Plays custom uploaded ezan recording if available, otherwise bundled CC0 ezan.ogg.
 */
export async function playEzanAudio(volume = 0.75): Promise<boolean> {
  cleanupCurrent();

  try {
    let src = DEFAULT_EZAN_URL;
    const custom = await getCustomEzanBlob();
    if (custom) {
      activeObjectUrl = URL.createObjectURL(custom.blob);
      src = activeObjectUrl;
    }

    const audio = new Audio(src);
    audio.volume = Math.max(0.05, Math.min(1, volume));
    activeAudio = audio;

    audio.addEventListener("ended", () => {
      cleanupCurrent();
      notify(false);
    });
    audio.addEventListener("error", () => {
      cleanupCurrent();
      notify(false);
    });

    await audio.play();
    notify(true);
    return true;
  } catch (err) {
    console.warn("Ezan sesi oynatılamadı:", err);
    cleanupCurrent();
    notify(false);
    return false;
  }
}

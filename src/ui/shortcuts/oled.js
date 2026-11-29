// The OLED black overlay. webOS holds its screensaver off while a video is
// playing, and nothing else in this page can: webOSDev and webOS are undefined
// here, and a key this mod sends is untrusted, so it does not reset the TV's
// idle timer (the synthetic Up presses this used to send did nothing). So the
// overlay leans on playback: entered with a video playing, it resumes that
// video if something pauses it; entered with nothing playing, it warns that
// the screensaver may come on.
import './oled.css';
import { getVideo } from '../../core/dom.js';
import { createElement } from '../dom.js';
import { showNotification } from '../toast/index.js';

const OVERLAY_ID = 'ytaf-oled-overlay';
const KEEP_PLAYING_MS = 30 * 1000;
const WARNING_MS = 8000;

let keepPlayingTimer = null;

/** Whether the black OLED overlay is showing. */
export function isOledOverlayActive() {
  return !!document.getElementById(OVERLAY_ID);
}

/** A video that is playing now: not paused and not at its end. */
function isPlaying(video) {
  return !!video && !video.paused && !video.ended;
}

/**
 * The OLED black overlay, toggled by the toggle_oled shortcut. Entered over a
 * playing video, it checks every 30s that the video still plays and resumes it
 * otherwise; a video the user paused before entering is left paused.
 */
export function toggleOledOverlay() {
  const overlay = document.getElementById(OVERLAY_ID);
  if (overlay) {
    overlay.remove();
    if (keepPlayingTimer) {
      clearInterval(keepPlayingTimer);
      keepPlayingTimer = null;
    }
    showNotification('Black Overlay Deactivated');
    return;
  }

  document.body.appendChild(createElement('div', { id: OVERLAY_ID }));
  if (isPlaying(getVideo())) {
    keepPlayingTimer = setInterval(() => {
      const video = getVideo();
      if (video && video.paused && !video.ended) {
        const played = video.play();
        if (played && typeof played.catch === 'function') played.catch(() => {});
      }
    }, KEEP_PLAYING_MS);
    // No "activated" toast: the screen going black says it.
    return;
  }
  // The toasts sit above the overlay, so this one is read.
  showNotification(
    'Black Overlay Activated\nNo video playing: the screensaver may start',
    WARNING_MS
  );
}

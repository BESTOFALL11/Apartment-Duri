export type PhotoMotion = 'open' | 'close' | 'next' | 'previous';

/**
 * Map the uncropped full-size image to the visible part of its cover thumbnail.
 * A uniform scale keeps portraits and landscapes undistorted throughout the move.
 */
function thumbnailFrame(image: DOMRect, tile: DOMRect): Keyframe {
  const scale = Math.max(tile.width / image.width, tile.height / image.height);
  const dx = tile.left + tile.width / 2 - image.left - image.width / 2;
  const dy = tile.top + tile.height / 2 - image.top - image.height / 2;
  const cropX = Math.max(0, (image.width - tile.width / scale) / 2);
  const cropY = Math.max(0, (image.height - tile.height / scale) / 2);
  return {
    transform: `translate(${dx}px, ${dy}px) scale(${scale})`,
    clipPath: `inset(${cropY}px ${cropX}px round ${16 / scale}px)`,
  };
}

export function movePhoto(image: HTMLImageElement, tile: HTMLElement | null, motion: PhotoMotion) {
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (preference.matches || !image.animate || !image.naturalWidth) return;

  const closing = motion === 'close';
  const paging = motion === 'next' || motion === 'previous';
  const full: Keyframe = { transform: 'none', opacity: 1, clipPath: 'inset(0px round 8px)' };
  let start: Keyframe;

  if (paging) {
    const x = motion === 'next' ? 6 : -6;
    start = { transform: `translateX(${x}%)`, opacity: 0.35 };
  } else {
    const source = tile?.getBoundingClientRect();
    const target = image.getBoundingClientRect();
    // A guest can page well beyond the visible thumbnails. Never fly to an offscreen card.
    start = source && source.width && source.height && target.width && target.height &&
      source.bottom > 100 && source.top < window.innerHeight
      ? thumbnailFrame(target, source)
      : { transform: 'scale(0.96)', opacity: 0.4 };
  }

  const animation = image.animate(closing ? [full, start] : [start, full], {
    duration: closing ? 280 : paging ? 320 : 460,
    easing: closing ? 'cubic-bezier(.32,0,.3,1)' : 'cubic-bezier(.18,.78,.22,1)',
    fill: closing ? 'forwards' : 'none',
  });
  const stop = () => animation.cancel();
  preference.addEventListener('change', stop);
  const release = () => preference.removeEventListener('change', stop);
  animation.finished.then(release, release);
  return stop;
}

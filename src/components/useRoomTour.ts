import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { ROOM_ORDER, type RoomId } from '../data';
import { scrollBehavior } from '../utils';

/** Only scroll the button strip. scrollIntoView can move the page behind the dialog. */
export function useRoomStrip(room: RoomId | null) {
  const strip = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const row = strip.current;
    if (!room || !row) return;
    const reveal = (behavior: ScrollBehavior) => {
      const tab = row.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
      if (!tab || row.scrollWidth <= row.clientWidth) return;
      const inset = parseFloat(getComputedStyle(row).paddingInlineStart);
      const left = tab.offsetLeft - inset;
      const right = tab.offsetLeft + tab.offsetWidth + inset - row.clientWidth;
      // Re-target an in-flight scroll even if the new button is already visible.
      row.scrollTo({ left: Math.min(left, Math.max(right, row.scrollLeft)), behavior });
    };
    reveal(scrollBehavior());
    const onResize = () => reveal('instant');
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [room]);

  return strip;
}

export function useRoomTour(initialRoom: RoomId | null) {
  const [activeRoom, setActiveRoom] = useState<RoomId>(ROOM_ORDER[0]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const roomRefs = useRef<Partial<Record<RoomId, HTMLDivElement | null>>>({});
  const frame = useRef<number | null>(null);

  const stop = useCallback(() => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
  }, []);

  const followScroll = useCallback(() => {
    // During a button-initiated move, the destination owns the highlight.
    if (frame.current !== null) return;
    const scroller = scrollRef.current;
    if (!scroller) return;
    const top = scroller.scrollTop;
    const marker = top + Math.min(140, scroller.clientHeight * 0.25);
    let current = ROOM_ORDER[0];
    for (const room of ROOM_ORDER) {
      const section = roomRefs.current[room];
      if (section && section.offsetTop <= marker) current = room;
    }
    if (top + scroller.clientHeight >= scroller.scrollHeight - 1) {
      current = ROOM_ORDER[ROOM_ORDER.length - 1];
    }
    setActiveRoom(current);
  }, []);

  const goToRoom = useCallback((room: RoomId, smooth = true) => {
    stop();
    const scroller = scrollRef.current;
    const section = roomRefs.current[room];
    const first = roomRefs.current[ROOM_ORDER[0]];
    if (!scroller || !section || !first) return;

    setActiveRoom(room);
    // Align the content, excluding the rule and spacing above subsequent rooms.
    const start = scroller.scrollTop;
    const end = Math.min(section.offsetTop - first.offsetTop, scroller.scrollHeight - scroller.clientHeight);
    const distance = end - start;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!smooth || reduced.matches || Math.abs(distance) < 2) {
      scroller.scrollTop = end;
      return;
    }

    // A native scroll across all 18 photos can take over a second on phones.
    // Measure once, then ease between the two positions without reading layout per frame.
    const duration = Math.min(640, 270 + 5.5 * Math.sqrt(Math.abs(distance)));
    const started = performance.now();
    const step = (now: number) => {
      const t = reduced.matches ? 1 : Math.min(1, Math.max(0, (now - started) / duration));
      scroller.scrollTop = start + distance * t * t * (3 - 2 * t);
      frame.current = t < 1 ? requestAnimationFrame(step) : null;
    };
    frame.current = requestAnimationFrame(step);
  }, [stop]);

  useLayoutEffect(() => {
    if (!initialRoom) return;
    goToRoom(initialRoom, false);
    return stop;
  }, [initialRoom, goToRoom, stop]);

  const interrupt = () => {
    if (frame.current === null) return;
    stop();
    followScroll();
  };

  return { activeRoom, scrollRef, roomRefs, goToRoom, followScroll, interrupt };
}

/**
 * Reliable cross-browser smooth scroll to a section ID.
 * Computes exact document Y with navbar offset instead of scrollIntoView,
 * avoiding Android Chrome smooth-scroll cancellation during menu close/focus loss.
 */
export function scrollToSection(id: string, delayMs = 0, headerOffset = 80): void {
  const performScroll = () => {
    const el = document.getElementById(id);
    if (!el) return;
    const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - headerOffset);
    window.scrollTo({ top, behavior: 'smooth' });
  };

  if (delayMs > 0) {
    window.setTimeout(performScroll, delayMs);
  } else {
    performScroll();
  }
}

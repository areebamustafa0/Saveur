import { ReactNode, useRef, useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Horizontal scroller. Swipes on touch, arrow buttons on desktop.
 * Keeps long sections short vertically without hiding content.
 */
export default function Carousel({
  children,
  itemWidth = 260,
  label,
}: {
  children: ReactNode;
  itemWidth?: number;
  label: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const sync = () => {
    const el = ref.current;
    if (!el) return;
    setAtStart(el.scrollLeft < 8);
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 8);
  };

  useEffect(() => {
    sync();
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const nudge = (dir: 1 | -1) => {
    ref.current?.scrollBy({ left: dir * itemWidth * 2, behavior: 'smooth' });
  };

  return (
    <div className="relative group/carousel">
      <div
        ref={ref}
        onScroll={sync}
        role="region"
        aria-label={label}
        className="no-scrollbar -mx-5 sm:-mx-8 px-5 sm:px-8 overflow-x-auto scroll-smooth snap-x snap-mandatory"
      >
        <div className="flex gap-5">{children}</div>
      </div>

      {/* Desktop arrows — hidden until hover, never on touch */}
      {!atStart && (
        <button
          type="button"
          onClick={() => nudge(-1)}
          aria-label="Scroll left"
          className="hidden lg:grid absolute left-0 top-[38%] -translate-y-1/2 -translate-x-1/2 w-10 h-10 place-items-center rounded-full surface border hairline lift z-10 opacity-0 group-hover/carousel:opacity-100 transition-opacity hover:border-clay-500"
        >
          <ChevronLeft size={18} />
        </button>
      )}
      {!atEnd && (
        <button
          type="button"
          onClick={() => nudge(1)}
          aria-label="Scroll right"
          className="hidden lg:grid absolute right-0 top-[38%] -translate-y-1/2 translate-x-1/2 w-10 h-10 place-items-center rounded-full surface border hairline lift z-10 opacity-0 group-hover/carousel:opacity-100 transition-opacity hover:border-clay-500"
        >
          <ChevronRight size={18} />
        </button>
      )}
    </div>
  );
}

import * as React from "react";
import { cn } from "../lib/cn";
import { Button } from "./button";
import { Loader } from "./loader";
import { useMessages } from "./messages";

const endClass =
  "au:flex au:flex-col au:items-center au:justify-center au:py-6 au:text-center";

interface LoadMoreProps {
  className?: string;
  /** Why the next page couldn't load, like the error's message. "Try again" calls `onLoadMore`. */
  error?: React.ReactNode;
  /** Whether the next page is loading. */
  loading?: boolean;
  /** Loads the next page. Leave it out at the end of the list. */
  onLoadMore?: () => void;
}

/**
 * Goes after a list or DataTable that loads page by page, like Convex's
 * `usePaginatedQuery`. It loads the next page once it scrolls into view,
 * with a "Load more" button for keyboards, and shows a loader or `error`.
 */
function LoadMore({ className, error, loading, onLoadMore }: LoadMoreProps) {
  const messages = useMessages();
  const end = React.useRef<HTMLDivElement>(null);
  const load = React.useRef(onLoadMore);
  const ready = Boolean(onLoadMore) && !loading && !error;
  React.useLayoutEffect(() => {
    load.current = onLoadMore;
  });
  // After every render, so a page that leaves the end in view loads the next one, even one that came without a loading render.
  React.useLayoutEffect(() => {
    if (!(ready && end.current)) {
      return;
    }
    // Ignores an entry still queued once a click or the next render took over.
    let live = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (live && entry?.isIntersecting) {
          live = false;
          load.current?.();
        }
      },
      { rootMargin: "400px" }
    );
    observer.observe(end.current);
    return () => {
      live = false;
      observer.disconnect();
    };
  });

  if (error) {
    return (
      <div className={cn(endClass, className)}>
        <p className="au:text-sm au:font-medium au:text-gray-950">
          {messages.moreFailed}
        </p>
        <p className="au:text-sm au:text-gray-600">{error}</p>
        {onLoadMore ? (
          <Button
            className="au:mt-3"
            onClick={onLoadMore}
            size="sm"
            variant="outline"
          >
            {messages.tryAgain}
          </Button>
        ) : null}
      </div>
    );
  }
  if (!(loading || onLoadMore)) {
    return null;
  }
  return (
    <div className={cn(endClass, className)} ref={end}>
      {/* Stays while loading, so keyboard focus stays on it. */}
      <Button
        aria-busy={loading}
        onClick={loading ? undefined : onLoadMore}
        size="sm"
        variant="ghost"
      >
        {loading ? <Loader size="sm" /> : messages.loadMore}
      </Button>
    </div>
  );
}

export type { LoadMoreProps };
export { LoadMore };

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

  // A retry can still carry the last error, so loading wins.
  const failed = Boolean(error) && !loading;
  if (!(loading || onLoadMore || failed)) {
    return null;
  }
  let label: React.ReactNode = messages.loadMore;
  if (loading) {
    label = <Loader size="sm" />;
  } else if (failed) {
    label = messages.tryAgain;
  }
  return (
    <div className={cn(endClass, className)} ref={end}>
      {failed ? (
        <div className="au:mb-3">
          <p className="au:text-sm au:font-medium au:text-gray-950">
            {messages.moreFailed}
          </p>
          <p className="au:text-sm au:text-gray-600">{error}</p>
        </div>
      ) : null}
      {/* One button in every state, so keyboard focus stays on it. */}
      {loading || onLoadMore ? (
        <Button
          aria-busy={loading}
          onClick={loading ? undefined : onLoadMore}
          size="sm"
          variant={failed ? "outline" : "ghost"}
        >
          {label}
        </Button>
      ) : null}
    </div>
  );
}

export type { LoadMoreProps };
export { LoadMore };

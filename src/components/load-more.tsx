import * as React from "react";
import { cn } from "../lib/cn";
import { Button } from "./button";
import { Loader } from "./loader";
import { useMessages } from "./messages";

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
  const loadMore = React.useEffectEvent(() => onLoadMore?.());
  const ready = Boolean(onLoadMore) && !loading && !error;
  const end = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (!(ready && end.current)) {
      return;
    }
    // A new observer after each page reports right away, so a page that leaves the end in view loads the next one too.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          loadMore();
        }
      },
      { rootMargin: "400px" }
    );
    observer.observe(end.current);
    return () => observer.disconnect();
  }, [ready]);

  let content: React.ReactNode = null;
  if (error) {
    content = (
      <>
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
      </>
    );
  } else if (loading) {
    content = <Loader />;
  } else if (onLoadMore) {
    content = (
      <Button onClick={onLoadMore} size="sm" variant="ghost">
        {messages.loadMore}
      </Button>
    );
  }
  return (
    <div
      className={cn(
        "au:flex au:flex-col au:items-center au:justify-center au:py-6 au:text-center au:empty:hidden",
        className
      )}
      ref={end}
    >
      {content}
    </div>
  );
}

export type { LoadMoreProps };
export { LoadMore };

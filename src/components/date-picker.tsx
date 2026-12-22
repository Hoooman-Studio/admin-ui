import { formatDate, formatDateRange } from "@ui-sdk/react/date";
import {
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
  DatePickerContent,
  DatePickerInput,
  DatePicker as DatePickerPart,
  type DatePickerState,
  DatePickerTrigger,
} from "@ui-sdk/react/date-picker";
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import * as React from "react";
import { cn } from "../lib/cn";
import { buttonVariants } from "./button";
import { useMessages } from "./messages";
import { controlBoxClass } from "./select";

type DatePickerProps = Omit<
  React.ComponentProps<typeof DatePickerPart>,
  "className" | "children"
> & {
  className?: string;
  /** Names the calendar button, which also reads out the chosen date. */
  triggerLabel?: string;
  /** Names the end input in range mode. The field's label names the start. */
  endLabel?: string;
};

const hiddenWhileFormatted =
  "au:[[data-formatted]:not(:focus-within)>&]:text-transparent";

const inputClass = cn(
  "au:text-input au:tabular au:h-full au:w-full au:min-w-0 au:flex-1 au:in-data-[slot=form-field-box]:h-5 au:bg-transparent au:outline-none au:placeholder:text-gray-500 au:disabled:cursor-not-allowed au:data-invalid:text-red-500",
  hiddenWhileFormatted
);

const rangeInputClass = "au:w-auto au:flex-none au:field-sizing-content";

const navClass = cn(
  buttonVariants({ variant: "ghost", size: "icon-sm" }),
  "au:rtl:[&_svg]:-scale-x-100"
);

const dayClass =
  "au:tabular au:size-8 au:cursor-default au:rounded-lg au:text-center au:align-middle au:text-sm au:text-gray-950 au:outline-none au:hover:bg-alpha/5 au:focus-visible:ring-2 au:focus-visible:ring-accent au:data-outside:text-gray-500 au:data-today:bg-alpha/5 au:data-today:font-semibold au:data-disabled:pointer-events-none au:data-disabled:opacity-40 au:data-unavailable:line-through au:data-range-middle:rounded-none au:data-range-middle:bg-accent/10 au:data-preview:bg-accent/10 au:data-selected:bg-accent au:data-selected:text-accent-foreground au:data-selected:hover:bg-accent/90 au:data-range-middle:data-selected:bg-accent/10 au:data-range-middle:data-selected:text-gray-950";

const mediumDate = { dateStyle: "medium" } as const;

/**
 * A date field: type a date in the page's language, or pick one from the
 * calendar popup. Values are ISO date strings like "2026-10-16". Until the
 * input is focused, a picked date reads like "9 Dec 2026" in the page's
 * language. `mode="range"` shows a start and an end input.
 */
function DatePicker({
  className,
  triggerLabel,
  endLabel,
  mode,
  locale,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  ...props
}: DatePickerProps) {
  const messages = useMessages();
  const [pageLocale, readPageLocale] = usePageLocale();
  // The name belongs on the text input, not the wrapper. Inside a Field, its label names it.
  const name = { "aria-label": ariaLabel, "aria-labelledby": ariaLabelledby };
  const calendar = (
    <>
      <DatePickerTrigger
        aria-label={triggerLabel ?? messages.chooseDate}
        className="au:hover:bg-alpha/5 au:focus-visible:outline-accent au:flex au:size-6 au:shrink-0 au:items-center au:justify-center au:rounded-md au:text-gray-500 au:hover:text-gray-950 au:focus-visible:outline-2 au:disabled:pointer-events-none au:in-data-[slot=form-field-box]:size-5"
      >
        <CalendarIcon aria-hidden="true" className="au:size-4" />
      </DatePickerTrigger>
      <DatePickerContent
        className="au:border-alpha/5 au:shadow-dropdown au:ease-fluid au:flex au:origin-(--transform-origin) au:flex-col au:gap-2 au:rounded-2xl au:border au:bg-gray-50 au:p-3 au:text-gray-950 au:transition-[opacity,scale] au:duration-150 au:outline-none au:data-ending-style:scale-95 au:data-ending-style:opacity-0 au:data-starting-style:scale-95 au:data-starting-style:opacity-0 au:motion-reduce:transition-none"
        collisionPadding={8}
        sideOffset={4}
      >
        <div className="au:flex au:items-center au:justify-between au:gap-2">
          <CalendarPrevious
            aria-label={messages.previousMonth}
            className={navClass}
          >
            <ChevronLeftIcon aria-hidden="true" />
          </CalendarPrevious>
          <CalendarHeading className="au:text-sm au:font-semibold" />
          <CalendarNext aria-label={messages.nextMonth} className={navClass}>
            <ChevronRightIcon aria-hidden="true" />
          </CalendarNext>
        </div>
        <CalendarGrid className="au:border-collapse">
          <CalendarWeekdays>
            {(index) => (
              <CalendarWeekday
                className="au:size-8 au:text-xs au:font-normal au:text-gray-500"
                index={index}
              />
            )}
          </CalendarWeekdays>
          <CalendarWeeks>
            {(cell) => <CalendarDay className={dayClass} value={cell.date} />}
          </CalendarWeeks>
        </CalendarGrid>
      </DatePickerContent>
    </>
  );
  return (
    <DatePickerPart
      className={cn(
        controlBoxClass,
        "au:gap-1 au:pe-1 au:data-invalid:border-red-500 au:hover:data-invalid:border-red-500",
        className
      )}
      locale={locale}
      mode={mode}
      {...props}
    >
      {(state) => {
        const text = formatted(state, locale ?? pageLocale);
        return (
          <>
            <div
              className="au:relative au:flex au:h-full au:min-w-0 au:flex-1 au:items-center au:gap-1"
              data-formatted={text === undefined ? undefined : ""}
              ref={readPageLocale}
            >
              {mode === "range" ? (
                <>
                  <DatePickerInput
                    {...name}
                    className={cn(inputClass, rangeInputClass)}
                  />
                  <span
                    aria-hidden="true"
                    className={cn(
                      "au:text-sm au:text-gray-500",
                      hiddenWhileFormatted
                    )}
                  >
                    –
                  </span>
                  <DatePickerInput
                    aria-label={endLabel ?? messages.endDate}
                    className={cn(inputClass, rangeInputClass)}
                    end
                  />
                </>
              ) : (
                <DatePickerInput {...name} className={inputClass} />
              )}
              {text !== undefined && (
                <span
                  aria-hidden="true"
                  className="au:text-input au:pointer-events-none au:absolute au:inset-x-0 au:top-1/2 au:-translate-y-1/2 au:truncate au:[:focus-within>&]:invisible"
                >
                  {text}
                </span>
              )}
            </div>
            {calendar}
          </>
        );
      }}
    </DatePickerPart>
  );
}

/** The picked date as people read it, or nothing while an input holds text that isn't a date. */
function formatted(state: DatePickerState, locale: string | undefined) {
  if (state.invalid || state.value === null) {
    return;
  }
  return typeof state.value === "string"
    ? formatDate(state.value, locale, mediumDate)
    : formatDateRange(...state.value, locale, mediumDate);
}

/** The `lang` the picker sits under, which UI SDK reads typed dates in when no `locale` is given. */
function usePageLocale() {
  const [locale, setLocale] = React.useState<string>();
  const read = React.useCallback((el: HTMLElement | null) => {
    if (!el) {
      return;
    }
    try {
      setLocale(
        Intl.getCanonicalLocales(
          el.closest("[lang]")?.getAttribute("lang") ?? []
        )[0]
      );
    } catch {
      setLocale(undefined);
    }
  }, []);
  return [locale, read] as const;
}

export type { DatePickerProps };
export { DatePicker };

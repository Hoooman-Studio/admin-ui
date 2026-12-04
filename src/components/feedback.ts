import { createAlertDialogController } from "@ui-sdk/react/alert-dialog";
import { toast } from "@ui-sdk/react/toast";
import * as React from "react";
import { type FormResult, isFormResult } from "../lib/form-result";
import { useMessages } from "./messages";

type SessionCheck = (error: unknown) => boolean;

/** What AdminProvider hands down for errors. */
const ProviderContext = React.createContext<{
  /** This provider's check or one around it, ready on the first render. */
  isSessionError: SessionCheck;
  /** Every provider's check, kept by the outermost one for the dialogs it shows. */
  checks: SessionCheck[];
} | null>(null);

/** What to show for an error thrown at the admin: the session message when an AdminProvider's `isSessionError` matches it, else `fallback`. */
function useFailureText() {
  const isSessionError = React.use(ProviderContext)?.isSessionError;
  const { failed, sessionExpired } = useMessages();
  return React.useCallback(
    (error: unknown, fallback = failed) =>
      isSessionError?.(error) ? sessionExpired : fallback,
    [isSessionError, failed, sessionExpired]
  );
}

interface Refusal {
  /** Without one, the generic failure message. */
  message?: string;
  /** The refused action, like the button's name. */
  title: string;
}

/** Opens the RefusalDialog that AdminProvider mounts. */
const refusals = createAlertDialogController<Refusal>();

/** Shows a done FormResult: `message` as a success toast, `warning` as a warning toast that stays until dismissed. */
function toastDone({ message, warning }: Extract<FormResult, { ok: true }>) {
  // Newest shows on top: the warning goes first, so `message` reads above it.
  if (warning) {
    toast.warning(warning, {
      duration: Number.POSITIVE_INFINITY,
      // The Toaster names a cancel button without a label.
      cancel: { label: undefined },
    });
  }
  if (message) {
    toast.success(message);
  }
}

/** Shows the result of the action named `title`: a refusal in an alert dialog, a done result as toasts. */
function showResult(title: string, result: FormResult) {
  if (result.ok) {
    toastDone(result);
    return;
  }
  refusals.open({
    payload: { title, message: result.message },
  });
}

const whitespace = /\s+/u;

/** What a trigger is called: its `aria-label` or `aria-labelledby`, or its text without hidden parts like a shortcut. */
function nameOf(element: Element | null) {
  const label =
    element?.getAttribute("aria-label") ??
    element
      ?.getAttribute("aria-labelledby")
      ?.split(whitespace)
      .filter(Boolean)
      .map((id) =>
        document.querySelector(`#${CSS.escape(id)}`)?.textContent.trim()
      )
      .join(" ");
  if (!element || label) {
    return label ?? "";
  }
  const copy = element.cloneNode(true) as Element;
  for (const hidden of copy.querySelectorAll("[aria-hidden=true]")) {
    hidden.remove();
  }
  return copy.textContent.trim();
}

/**
 * Runs a trigger's action and shows how it ended, so Buttons and menu items
 * behave like `confirm()`: a returned FormResult as showResult does, a thrown
 * error as a refusal with `failureText`. The error still reaches the
 * trigger, which keeps it in its `error` state and stops there.
 */
function runAction(
  action: () => unknown,
  title: string,
  failureText: (error: unknown) => string
): unknown {
  const show = (value: unknown) => {
    if (isFormResult(value)) {
      showResult(title, value);
    }
  };
  const fail = (error: unknown): never => {
    console.error(error);
    showResult(title, { ok: false, message: failureText(error) });
    throw error;
  };
  let returned: unknown;
  try {
    returned = action();
  } catch (error) {
    fail(error);
  }
  if (returned instanceof Promise) {
    return returned.then(show, fail);
  }
  show(returned);
  return returned;
}

/** A ref to name a trigger by, merged with the `ref` it was given. */
function useTriggerRef<T extends Element>(
  ref: React.Ref<T> | undefined
): { element: React.RefObject<T | null>; ref: React.RefCallback<T> } {
  const element = React.useRef<T>(null);
  const merged = React.useCallback<React.RefCallback<T>>(
    (node) => {
      element.current = node;
      const cleanup = typeof ref === "function" ? ref(node) : undefined;
      if (ref && typeof ref !== "function") {
        ref.current = node;
      }
      return () => {
        element.current = null;
        if (typeof cleanup === "function") {
          cleanup();
        } else if (typeof ref === "function") {
          ref(null);
        } else if (ref) {
          ref.current = null;
        }
      };
    },
    [ref]
  );
  return { element, ref: merged };
}

/**
 * A menu or command item's `onSelect` run through runAction, named after the
 * item's text. Spread both onto the item.
 */
function useItemAction<Event>(
  onSelect: ((event: Event) => unknown) | undefined,
  ref: React.Ref<HTMLDivElement> | undefined
): {
  onSelect: ((event: Event) => unknown) | undefined;
  ref: React.RefCallback<HTMLDivElement>;
} {
  const item = useTriggerRef(ref);
  const failureText = useFailureText();
  return {
    onSelect:
      onSelect &&
      ((event: Event) =>
        runAction(
          () => onSelect(event),
          nameOf(item.element.current),
          failureText
        )),
    ref: item.ref,
  };
}

export type { Refusal, SessionCheck };
export {
  nameOf,
  ProviderContext,
  refusals,
  runAction,
  toastDone,
  useFailureText,
  useItemAction,
  useTriggerRef,
};

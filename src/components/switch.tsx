import { Switch as SwitchPart, SwitchThumb } from "@ui-sdk/react/switch";
import { LoaderCircleIcon } from "lucide-react";
import * as React from "react";
import { cn } from "../lib/cn";
import { isFormResult } from "../lib/form-result";
import { ChoiceField, type ChoiceFieldProps } from "./choice-field";
import { nameOf, runAction, useFailureText, useTriggerRef } from "./feedback";

type ChangeHandler = NonNullable<
  React.ComponentProps<typeof SwitchPart>["onCheckedChange"]
>;

type SwitchProps = Omit<
  React.ComponentProps<typeof SwitchPart>,
  "className" | "children" | "controller" | "onCheckedChange"
> & {
  className?: string;
  /**
   * Runs when the person flips it. Return a Promise, like a save, and it
   * shows as pending and keeps its value until the save works. A FormResult
   * or thrown error shows like a Button's.
   */
  onCheckedChange?: (...args: Parameters<ChangeHandler>) => unknown;
};

/** An on/off switch on its own. Name it with `aria-label`, or use SwitchField for a visible label. */
function Switch({
  className,
  checked,
  defaultChecked,
  onCheckedChange,
  ref,
  ...props
}: SwitchProps) {
  const failureText = useFailureText();
  const trigger = useTriggerRef(ref);
  // The value when you don't pass `checked`: it changes only once a change worked.
  const [own, setOwn] = React.useState(defaultChecked ?? false);
  const [pending, setPending] = React.useState(false);
  // Blocks a second flip before `pending` renders.
  const saving = React.useRef<boolean>(false);

  const change = React.useCallback<ChangeHandler>(
    (next, details) => {
      if (saving.current) {
        details.cancel();
        return;
      }
      let returned: unknown;
      const kept = (value: unknown) =>
        !(details.canceled || (isFormResult(value) && !value.ok));
      let tracked: unknown;
      try {
        tracked = runAction(
          () => {
            returned = onCheckedChange?.(next, details);
            return returned;
          },
          nameOf(trigger.element.current),
          failureText
        );
      } catch {
        details.cancel();
        return;
      }
      if (!(returned instanceof Promise && tracked instanceof Promise)) {
        if (kept(returned)) {
          setOwn(next);
        } else {
          details.cancel();
        }
        return;
      }
      saving.current = true;
      setPending(true);
      returned.then(
        (value) => kept(value) && setOwn(next),
        () => undefined
      );
      tracked
        .catch(() => undefined)
        .finally(() => {
          saving.current = false;
          setPending(false);
        });
    },
    [onCheckedChange, trigger.element, failureText]
  );

  return (
    <SwitchPart
      checked={checked ?? own}
      className={cn(
        "au:group/switch au:bg-alpha/10 au:focus-visible:outline-accent au:inline-flex au:h-5 au:w-9 au:shrink-0 au:items-center au:rounded-full au:p-0.5 au:transition-colors au:duration-150 au:focus-visible:outline-2 au:focus-visible:outline-offset-2 au:aria-busy:cursor-progress au:data-checked:bg-gray-950 au:data-disabled:cursor-not-allowed au:data-disabled:opacity-40 au:data-invalid:ring-2 au:data-invalid:ring-red-500/70",
        className
      )}
      defaultChecked={defaultChecked}
      onCheckedChange={change}
      ref={trigger.ref}
      {...props}
      aria-busy={pending || props["aria-busy"]}
    >
      <SwitchThumb className="au:ease-fluid au:pointer-events-none au:flex au:size-4 au:items-center au:justify-center au:rounded-full au:bg-gray-50 au:shadow-sm au:transition-transform au:duration-150 au:data-checked:translate-x-4 au:rtl:data-checked:-translate-x-4">
        {pending ? (
          <LoaderCircleIcon
            aria-hidden="true"
            className="au:size-3 au:text-gray-950 au:motion-safe:animate-spin"
          />
        ) : null}
      </SwitchThumb>
    </SwitchPart>
  );
}

type SwitchFieldProps = Omit<SwitchProps, "disabled"> & ChoiceFieldProps;

/** A settings row: label and optional description, with the switch at the end. */
function SwitchField({
  label,
  description,
  error,
  disabled,
  className,
  ...props
}: SwitchFieldProps) {
  return (
    <ChoiceField
      className={className}
      control={<Switch {...props} />}
      controlSide="end"
      description={description}
      disabled={disabled}
      error={error}
      label={label}
    />
  );
}

export type { SwitchFieldProps, SwitchProps };
export { Switch, SwitchField };

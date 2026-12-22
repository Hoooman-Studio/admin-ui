# Changelog

## Unreleased

### Fixed

- A field's description and error start at the field's left edge, where they sat 4px to its right. So do the label, description and error of a `ChecklistField` or `RadioGroupField`, and the label of a field with no box around it.

## 0.6.0

### New

- `DatePicker` and `DateField` write a picked date the way people read it while the input isn't focused: "9 Dec 2026" in British English, "Dec 9, 2026" in American (`dateStyle: "medium"`, in the `locale` you pass or the page's `lang`). A range reads "1 – 30 Nov 2026". Focusing the input shows the date to edit, like "09/12/2026", and typing works as before.

### Fixed

- Toasts sit at the bottom of the screen on phones (narrower than 640px), where they used to cover the page's title. Wider screens keep them at the top. A page with a bar of its own at the bottom lifts them above it with `--au-toast-bottom`, the bar's height, set on the admin's root while the bar shows: `[data-admin-ui]:has(.save-bar) { --au-toast-bottom: 76px; }`.
- A toast's action or cancel button that returned a Promise shows the loader while it runs, like a `Button`. It went blank before.
- `NavItem`'s `count` is as dark as its label: 5.1:1 on the selected row in light and 4.8:1 in dark, up from 1.8:1 and 2.2:1. WCAG AA asks for 4.5:1.
- Fields, checkboxes, radios, the file drop area and `outline` buttons have borders you can see: 3.4:1 against the page in light and 4.5:1 in dark, up from 1.3:1. WCAG asks for 3:1. Their focus and error borders are at full strength, so neither is fainter than a field at rest, and an error's border stays red while hovered. Cards, menus, dialogs and dividers keep their hairlines.

## 0.5.0

### Breaking

- `Switch` and `SwitchField` no longer take `controller`. Pass `checked` and `onCheckedChange` from your own state or data instead.

### New

- `List` takes `rows`, `error` and `empty` like `DataTable`, with `children` rendering each row: `<List rows={rows} error={error}>{(row) => <ListRow key={row.id} … />}</List>`. It shows a loader while `rows` is `undefined`, then `error` or `empty` in place of the rows. Plain children work as before.
- `LoadMore` goes after a `List` or `DataTable` that loads page by page, like Convex's `usePaginatedQuery`: `<LoadMore loading={status === "LoadingMore"} onLoadMore={status === "CanLoadMore" ? () => loadMore(25) : undefined} />`. It loads the next page once it scrolls into view, has a "Load more" button for keyboards, and shows a loader, or `error` with "Try again". New messages: `loadMore` and `moreFailed`.
- `Switch` and `SwitchField` save on toggle: return a Promise from `onCheckedChange` and the thumb shows a spinner, further flips wait, and the switch keeps its value until the save works. A returned `FormResult` or thrown error shows like a `Button`'s, named after the switch's label.
- `useFailureText()` turns an error into what admin-ui would show for it: the session message when `isSessionError` matches, or the generic one (or your fallback). For your own error text, like a failed query's `error={failureText(error)}` on a `DataTable` or `List`.
- `MenuItem` and `CommandItem` show what their `onSelect` returns, like a `Button`'s `onClick`: a `FormResult` as toasts or an alert dialog named after the item.

### Fixed

- A `Button`, `MenuItem` or `CommandItem` whose action throws or rejects now says so, like `confirm({ action })`: an alert dialog with the generic message, or the session one when `isSessionError` matches. Before, a `Button` showed nothing.

## 0.4.0

### New

- `confirm()` takes an `action`. The dialog stays open with the button pending while it runs; return `{ ok: false, message }` to show the message in the dialog, or `{ ok: true, message }` to close it with a toast. `confirm()` still resolves `true` or `false`.
- `FormResult`'s `ok: true` takes a `warning`, for an action that worked but had a side effect fail ("Saved, but the welcome email failed."). It shows as a warning toast that stays until dismissed, next to `message`'s success toast, from `useAdminForm`, `FormDialog`, `FormDrawer` and `confirm({ action })`.
- `AdminProvider` takes `isSessionError`, like `(error) => error instanceof ConvexError && error.data === "Unauthenticated"`. A thrown error it matches in a form submit, a `FileField` upload, a `confirm({ action })` or an `ErrorBoundary` (like AdminShell's) shows "Your session expired. Sign in again." instead of the generic error. It applies to every provider it's nested with.
- Every word admin-ui shows by itself (button text, empty and error states, the session message, screen reader labels and announcements) can be translated or reworded: pass `AdminProvider` a `messages` object with your words from your own i18n library, like `messages={{ cancel: m.cancel(), selectedCount: ({ count }) => m.selected({ count }) }}`. Leave one out to keep the English; a nested provider inherits the outer one's words. It's typed from the English messages, so a misspelled name or wrong values is a type error. Label props like `cancelLabel` still win.
- Toasts show their `cancel` button, like `toast("…", { cancel: { label: "Dismiss" } })`.
- `Button` and `MenuItem` take a `disabledReason`: it disables them and says why, in a tooltip on the button or under the item's label. Both stay focusable, so keyboard and screen reader users get the reason too.
- Closing a `FormDialog` or `FormDrawer` with unsaved changes or a file still uploading (Escape, the backdrop, the close button or Cancel) first asks "Discard changes?". Saving closes it without asking.
- A `Button` whose `onClick` returns or resolves to a `FormResult` shows it: `ok: false` opens an alert dialog named after the button with `message` (or a generic one), `ok: true` shows `message` and `warning` as toasts, like forms do. Handlers that return anything else work as before.
- A pending `Button` looks disabled and shows the loader in place of its content, at the same size. This includes `DialogClose` and `AlertDialogClose` rendered as a Button.
- A page that throws while rendering no longer takes down the admin: `AdminShell` shows "Something went wrong" with "Try again" in the page area, and the header and nav keep working. Going to another page tries again too. Wrap a part of a page in `ErrorBoundary` to catch its errors in place. Your router's own error page still wins when it sits closer to the page (like a Next.js `error.tsx` inside the admin's folder), and `redirect()` and `notFound()` pass through.

### Fixed

- `Loader` stays visible when the device asks for reduced motion: its dots hold still instead of fading to almost nothing.

## 0.3.1

### New

- `FormDialog` and `FormDrawer` can take `open` and `onOpenChange` instead of a `trigger`, to open them from your own state, like the URL.
- `ChecklistField`, `CheckboxGroup` and `RadioGroup` with more than 8 options flow into as many columns as fit.

## 0.3.0

### Breaking: upgrade steps

1. Wrap the admin layout route, login page included, in `<AdminProvider accent="…">`. Move `accent` there from `AdminShell`.
2. Replace `AdminScope` with `AdminProvider`. It takes `className` to place it on a site page.
3. Remove any `<Toaster />` and `<ConfirmDialog />` you mounted: `AdminProvider` mounts them, and they are no longer exported. Toasts now show at the top centre.

`AdminShell` is now layout only and throws outside an `AdminProvider`.

### New

- `RowMenu`: the "…" menu for `ListRow` / `SortableListRow` `actions`, the same as DataTable's.
- `FilePreview`: a tile for an image, video, audio or other file, with uploading and error states.
- `Progress`: a progress bar.
- `ListRow` `wrap`: shows a long title and subtitle in full.
- Form (`/form`):
  - `bindField` and `FieldProps` for writing your own fields.
  - `FileField`: uploads through your `upload(file, onProgress)` and holds the returned ID.
  - `ChecklistField` for `string[]` fields.
  - `FormDrawer`: `FormDialog` in a drawer.
  - `SelectField` `emptyLabel` for a "None" choice on a nullable field.

### Fixed

- NavItem, PageToolbar, and cards in drawer and dialog bodies no longer get squashed when the page scrolls.
- On phones, `ListRow` meta and actions move under the title, and `PageHeader`'s description wraps.
- Toasts no longer cover drawer footer buttons.
- Forms show every error on every submit, field checks and the form schema together.
- A failed upload blocks saving until you retry or remove it.
- Outline button hover and the DateField focus ring.

## 0.2.0

- `SortableList` and `SortableListRow`: reorder short lists by dragging a grip or with the keyboard.

## 0.1.0

- First release.

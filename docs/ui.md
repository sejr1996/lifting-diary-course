# UI Coding Standards

## Component Library

**All UI must be built exclusively with [shadcn/ui](https://ui.shadcn.com/) components.**

- Do NOT create custom components. If a shadcn/ui component exists for a use case, use it.
- Do NOT use raw HTML elements styled with Tailwind as standalone components — wrap them in a shadcn/ui primitive or compose from existing shadcn/ui components.
- Do NOT install other component libraries (e.g. Radix UI directly, Headless UI, MUI, Chakra).
- If a required UI pattern is not available in shadcn/ui, raise it for discussion before building anything custom.

## Date Formatting

Use [`date-fns`](https://date-fns.org/) for all date formatting. No other date library should be used.

### Required format

Dates must display with an ordinal day, abbreviated month, and full year:

```
1st Sep 2025
2nd Aug 2025
3rd Jan 2026
4th Jun 2024
```

### Implementation

```ts
import { format } from "date-fns";

function formatDate(date: Date): string {
  const day = date.getDate();
  const suffix =
    day % 10 === 1 && day !== 11
      ? "st"
      : day % 10 === 2 && day !== 12
        ? "nd"
        : day % 10 === 3 && day !== 13
          ? "rd"
          : "th";

  return `${day}${suffix} ${format(date, "MMM yyyy")}`;
}
```

Use this utility wherever a date is rendered. Do not use `toLocaleDateString`, `Intl.DateTimeFormat`, or any other formatting approach.

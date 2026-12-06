"use client";

import { ErrorScreen } from "@/components/ErrorScreen";

/** Even the site's frame broke (root layout): the same error screen on a page of its own. */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>
        <title>Something went wrong · MAQDOOM&apos;S Big Mall</title>
        <ErrorScreen error={error} retry={retry} />
      </body>
    </html>
  );
}

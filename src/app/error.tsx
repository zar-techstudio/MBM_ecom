"use client";

import { ErrorScreen } from "@/components/ErrorScreen";

/** A page broke: the error screen inside the site's header and footer. */
export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  return <ErrorScreen error={error} retry={retry} />;
}

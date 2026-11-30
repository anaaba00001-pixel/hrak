"use client";

import { ActivityProvider } from "~/context/ActivityContext";
import ActivityWidget from "~/components/activity/ActivityWidget";
import { LocaleProvider } from "~/context/LocaleContext";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <LocaleProvider>
      <ActivityProvider>
        {children}
        <ActivityWidget />
      </ActivityProvider>
    </LocaleProvider>
  );
}

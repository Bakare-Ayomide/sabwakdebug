"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";

const EXCLUDED_DASHBOARDS = [
  "/admin",
  "/engineer",
  "/moderator",
  "/receptionist",
];

export function JivoChatWidget() {
  const pathname = usePathname();

  // Do not render the script if the current path starts with any of the excluded dashboard paths
  const isExcluded = EXCLUDED_DASHBOARDS.some(
    (path) => pathname?.startsWith(path)
  );

  if (isExcluded) {
    return null;
  }

  return (
    <Script
      src="//code.jivosite.com/widget/kwm4Td5sSH"
      strategy="lazyOnload"
    />
  );
}

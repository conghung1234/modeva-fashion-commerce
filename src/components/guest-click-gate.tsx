"use client";

import { useEffect } from "react";
import { loginDestination, safeReturnTo } from "@/lib/auth-navigation";

const gatedTarget =
  'a[href], button, input, select, textarea, summary, [role="button"], [role="link"], figure, article, img';

/** Redirects guest clicks on any control, link, card, or photo on the landing page to login/registration while ignoring empty space. */
export function GuestClickGate() {
  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const element = event.target instanceof Element ? event.target : null;
      const interactive = element?.closest(gatedTarget);
      if (!interactive) return;
      const anchor = element?.closest("a[href]");
      const rawHref = anchor?.getAttribute("href") ?? "";
      if (rawHref.startsWith("/dang-nhap") || rawHref.startsWith("/dang-ky")) return;
      event.preventDefault();
      event.stopPropagation();
      const target = rawHref ? safeReturnTo(rawHref) : undefined;
      window.location.assign(target ? loginDestination(target) : "/dang-nhap?reason=required");
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return null;
}

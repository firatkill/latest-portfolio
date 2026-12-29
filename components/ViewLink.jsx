"use client";

import { VIEW_KEY } from "@/lib/tour/stops.mjs";

// A link between the two versions of the site that also remembers the choice,
// so someone who picked the plain version gets it again on their next visit.
export default function ViewLink({ view, children, ...rest }) {
  const remember = () => {
    try {
      localStorage.setItem(VIEW_KEY, view);
    } catch {
      // Storage can be blocked; the link still works.
    }
  };
  return (
    <a href={view === "plain" ? "/plain" : "/"} onClick={remember} {...rest}>
      {children}
    </a>
  );
}

/** The "3D tour / Plain version" switch shown in both headers. */
export function ViewSwitch({ current }) {
  return (
    <div className="view-switch" role="group" aria-label="Version">
      <ViewLink view="tour" aria-current={current === "tour" ? "page" : undefined}>
        3D tour
      </ViewLink>
      <ViewLink view="plain" aria-current={current === "plain" ? "page" : undefined}>
        Plain<span className="view-switch-more">&nbsp;version</span>
      </ViewLink>
    </div>
  );
}

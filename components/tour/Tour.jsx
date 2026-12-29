"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import ViewLink, { ViewSwitch } from "@/components/ViewLink";
import { LAST_STOP, STOPS, clampStop, hashForStop, stopFromHash } from "@/lib/tour/stops.mjs";
import BidCard from "./BidCard";

// The home page: six stops on one road. The text is ordinary HTML laid over a
// WebGL canvas, so it is readable, selectable and indexable without the scene.
export default function Tour({ profile, start, stations, summary }) {
  const [stop, setStop] = useState(0);
  const stopRef = useRef(0);
  const moveFocus = useRef(false);
  const root = useRef(null);
  const canvas = useRef(null);
  const labelLayer = useRef(null);
  const headings = useRef([]);
  const scene = useRef(null);

  const go = useCallback((index, focus = true) => {
    const next = clampStop(index);
    if (next === stopRef.current) return;
    stopRef.current = next;
    moveFocus.current = focus;
    setStop(next);
  }, []);

  // Start the scene. It is loaded on its own so the text appears first.
  useEffect(() => {
    let cancelled = false;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const initial = stopFromHash(window.location.hash);
    stopRef.current = initial;
    setStop(initial);

    import("./scene")
      .then(({ createScene }) => {
        if (cancelled) return;
        scene.current = createScene({
          canvas: canvas.current,
          labelLayer: labelLayer.current,
          reducedMotion: motion.matches,
          onSettle: (index) => {
            if (root.current) root.current.dataset.settled = String(index);
          },
        });
        scene.current.setStop(stopRef.current, true);
        root.current.dataset.scene = "ready";
        window.__tour = scene.current;
      })
      .catch(() => {
        // No WebGL (or it failed to start): the plain version has everything.
        if (!cancelled) window.location.replace("/plain");
      });

    const onMotion = () => scene.current?.setReducedMotion(motion.matches);
    motion.addEventListener("change", onMotion);
    return () => {
      cancelled = true;
      motion.removeEventListener("change", onMotion);
      scene.current?.dispose();
      scene.current = null;
      delete window.__tour;
    };
  }, []);

  // Each change of stop: drive there, update the address, move focus.
  useEffect(() => {
    // On the first render the stop from the address has not been applied yet.
    if (stop !== stopRef.current) return;
    if (root.current) root.current.dataset.settled = "";
    scene.current?.setStop(stop);
    const address = hashForStop(stop) || window.location.pathname + window.location.search;
    if (window.location.hash !== hashForStop(stop)) window.history.replaceState(null, "", address);
    if (moveFocus.current) {
      moveFocus.current = false;
      headings.current[stop]?.focus({ preventScroll: true });
    }
  }, [stop]);

  // Keyboard, wheel, swipe and the address bar all drive the same thing.
  useEffect(() => {
    const el = root.current;
    const step = (by) => go(stopRef.current + by);

    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target.closest?.("input, textarea, select, [contenteditable]")) return;
      const moves = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 };
      if (e.key in moves) step(moves[e.key]);
      else if (e.key === "Home") go(0);
      else if (e.key === "End") go(LAST_STOP);
      else return;
      e.preventDefault();
    };

    let wheelSum = 0;
    let wheelAt = 0;
    const onWheel = (e) => {
      // Let a text panel that is taller than its box scroll first.
      const panel = e.target.closest?.(".t-panel");
      if (panel && panel.scrollHeight > panel.clientHeight + 4) return;
      const now = performance.now();
      if (now - wheelAt < 900) return;
      wheelSum += e.deltaY;
      if (Math.abs(wheelSum) < 50) return;
      step(wheelSum > 0 ? 1 : -1);
      wheelSum = 0;
      wheelAt = now;
    };

    let touch = null;
    const onTouchStart = (e) => {
      touch = e.target.closest?.(".t-panel") ? null : { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };
    const onTouchEnd = (e) => {
      if (!touch) return;
      const dx = e.changedTouches[0].clientX - touch.x;
      const dy = e.changedTouches[0].clientY - touch.y;
      touch = null;
      if (Math.abs(dy) > 48 && Math.abs(dy) > Math.abs(dx)) step(dy < 0 ? 1 : -1);
    };

    const onHash = () => go(stopFromHash(window.location.hash), false);

    window.addEventListener("keydown", onKey);
    window.addEventListener("hashchange", onHash);
    el.addEventListener("wheel", onWheel, { passive: true });
    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("hashchange", onHash);
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchend", onTouchEnd);
    };
  }, [go]);

  const heading = (index) => ({
    ref: (el) => {
      headings.current[index] = el;
    },
    tabIndex: -1,
  });

  return (
    <div className="t-root" ref={root} data-stop={stop} data-accent={STOPS[stop].accent} data-scene="loading">
      <canvas className="t-canvas" ref={canvas} aria-hidden="true" />
      <div className="t-scrim" aria-hidden="true" />
      <div className="t-labels" ref={labelLayer} aria-hidden="true" />

      <header className="t-top">
        <a className="t-name" href="/" onClick={(e) => (e.preventDefault(), go(0))}>
          {profile.name}
        </a>
        <div className="t-top-actions">
          <ViewSwitch current="tour" />
          {profile.cv && (
            <a className="t-btn t-btn--cv" href={profile.cv} download>
              Download CV
            </a>
          )}
        </div>
      </header>

      <main className="t-panel">
        <p className="t-sr" aria-live="polite">
          {stop > 0 && stop < LAST_STOP ? `Stop ${stop} of ${LAST_STOP - 1}` : STOPS[stop].label}
        </p>

        <section className="t-stop t-stop--start" hidden={stop !== 0} aria-labelledby="t-h-0">
          <p className="t-kicker">{start.kicker}</p>
          <h1 id="t-h-0" {...heading(0)}>
            {start.title}
          </h1>
          <ul className="t-facts">
            {start.facts.map((fact) => (
              <li key={fact}>{fact}</li>
            ))}
          </ul>
          <div className="t-actions">
            <button type="button" className="t-btn t-btn--accent" onClick={() => go(1)}>
              Take the 2-minute tour
            </button>
            <ViewLink view="plain" className="t-btn">
              No time? Read the plain version
            </ViewLink>
          </div>
          <p className="t-hint">{start.hint}</p>
        </section>

        {stations.map((s, i) => {
          const index = i + 1;
          return (
            <section key={s.title} className="t-stop" hidden={stop !== index} aria-labelledby={`t-h-${index}`}>
              <p className="t-meta">
                <span className="t-role">{s.role}</span>
                <span>
                  {String(index).padStart(2, "0")} of {String(stations.length).padStart(2, "0")} · {s.year}
                </span>
              </p>
              <h2 id={`t-h-${index}`} className="t-title" {...heading(index)}>
                {s.title}
              </h2>
              <p className="t-plain">{s.plain}</p>
              <p className="t-summary">{s.summary}</p>
              <ul className="t-skills">
                {s.skills.map((skill) => (
                  <li key={skill}>{skill}</li>
                ))}
              </ul>
              <p className="t-stack">
                {s.stack.split(", ").join(" · ")}
                {s.link && (
                  <>
                    {" · "}
                    <a href={s.link.href} target="_blank" rel="noreferrer">
                      {s.link.label}
                    </a>
                  </>
                )}
              </p>
              <div className="t-actions">
                <button type="button" className="t-btn t-btn--accent" onClick={() => go(index + 1)}>
                  {s.next}
                </button>
                <button type="button" className="t-btn" onClick={() => go(index - 1)}>
                  Back
                </button>
              </div>
              <aside className="t-aside t-aside--motion">
                <p className="t-aside-label">What moves here</p>
                <p>{s.motion}</p>
              </aside>
              <aside className="t-aside t-aside--card">
                <Sample kind={s.mock} active={stop === index} onBid={() => scene.current?.bid()} />
              </aside>
            </section>
          );
        })}

        <section className="t-stop" hidden={stop !== LAST_STOP} aria-labelledby={`t-h-${LAST_STOP}`}>
          <p className="t-kicker">{summary.kicker}</p>
          <h2 id={`t-h-${LAST_STOP}`} className="t-title" {...heading(LAST_STOP)}>
            {summary.title}
          </h2>
          <p className="t-summary t-summary--large">{summary.text}</p>
          <div className="t-actions">
            <a className="t-btn t-btn--accent" href={`mailto:${profile.email}`}>
              Email me
            </a>
            {profile.cv && (
              <a className="t-btn" href={profile.cv} download>
                Download CV
              </a>
            )}
            <a className="t-btn" href={profile.linkedin} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
            <a className="t-btn" href={profile.github} target="_blank" rel="noreferrer">
              GitHub
            </a>
          </div>
          <p className="t-more">
            The other products, my full experience and skills are in the <ViewLink view="plain">plain version</ViewLink>.
          </p>
          <aside className="t-aside t-aside--summary">
            <div className="t-card">
              <p className="t-card-head">
                <span className="t-card-name">{summary.cardTitle}</span>
                <span>For recruiters</span>
              </p>
              <dl className="t-rows">
                {summary.rows.map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </aside>
        </section>
      </main>

      <nav className="t-rail" aria-label="Tour stops">
        <button type="button" className="t-rail-step" onClick={() => go(stop - 1)} disabled={stop === 0} aria-label="Previous stop">
          ‹
        </button>
        <ol>
          {STOPS.map((s, i) => (
            <li key={s.id}>
              <button type="button" data-accent={s.accent} data-state={i === stop ? "current" : i < stop ? "done" : "ahead"} aria-current={i === stop ? "step" : undefined} onClick={() => go(i)}>
                <span className="t-dot" />
                <span className="t-rail-text">{s.label}</span>
              </button>
            </li>
          ))}
        </ol>
        <button type="button" className="t-rail-step" onClick={() => go(stop + 1)} disabled={stop === LAST_STOP} aria-label="Next stop">
          ›
        </button>
      </nav>

      <noscript>
        <p className="t-noscript">
          The tour needs JavaScript. Everything is also in the <a href="/plain">plain version</a>.
        </p>
      </noscript>
    </div>
  );
}

// A small piece of each product's screen, with invented sample data.
function Sample({ kind, active, onBid }) {
  if (kind === "auction") return <BidCard active={active} onBid={onBid} />;
  if (kind === "legal") {
    return (
      <div className="t-card">
        <p className="t-card-head">
          <span>Research</span>
          <span>Sample data</span>
        </p>
        <p className="t-card-title">Can a landlord raise the rent by more than inflation on a residential lease?</p>
        <p className="t-card-text">
          Not during the first five years. Increases are capped at the twelve-month change in the consumer price index.
        </p>
        <ol className="t-sources">
          <li>Turkish Code of Obligations, art. 344</li>
          <li>Court of Cassation, 3rd Civil Chamber</li>
        </ol>
      </div>
    );
  }
  if (kind === "hiring") {
    return (
      <div className="t-card">
        <p className="t-card-head">
          <span>Senior Backend Engineer</span>
          <span>Sample data</span>
        </p>
        <p className="t-chips">
          <span>Applied 24</span>
          <span data-on="true">Screening 9</span>
        </p>
        <p className="t-candidate">
          <span>Elif Demir</span>
          <span>AI score 86</span>
        </p>
        <p className="t-card-text">Six years of Postgres and queue work. No team lead experience yet.</p>
      </div>
    );
  }
  return (
    <div className="t-card">
      <p className="t-card-head">
        <span>Imports</span>
        <span>Sample data</span>
      </p>
      <p className="t-card-title">support-inbox-2019-2025.pst</p>
      <p className="t-progress-label">
        <span>Chunks</span>
        <span>812 / 1,270</span>
      </p>
      <div className="t-progress" role="img" aria-label="64 percent of chunks written">
        <span style={{ width: "64%" }} />
      </div>
      <ul className="t-log">
        <li>14:31:07 chunk 812 written</li>
        <li>14:31:05 chunk 811 written</li>
        <li data-warn="true">14:31:02 retry chunk 809, ok</li>
      </ul>
    </div>
  );
}

import React from "react";

// Small shared pieces so every page uses the same heading sizes, spacing and
// marker strokes. Colours and .btn/.link/.mark live in styles/globals.css.

// pen: "web" | "test" | "esports" | "discord"
export function Mark({ pen = "web", draw = false, delay, className = "", children }) {
  return (
    <span
      className={`mark mark-${pen} ${draw ? "mark-draw" : ""} ${className}`}
      style={delay ? { "--mark-delay": `${delay}ms` } : undefined}
    >
      {children}
    </span>
  );
}

// Top of every inner page: the h1 and, under it, whatever introduces the page.
export function PageHeader({ title, children }) {
  return (
    <header className="wrap pt-10 pb-12 md:pt-16 md:pb-16">
      <h1 className="font-display text-display font-bold text-ink">{title}</h1>
      {children && (
        <div className="mt-6 max-w-2xl text-lead text-body">{children}</div>
      )}
    </header>
  );
}

// An h2 with an optional intro line and an optional link on the right.
export function SectionHeading({ title, intro, action }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
      <div className="max-w-3xl">
        <h2 className="font-display text-title font-bold text-ink">{title}</h2>
        {intro && <p className="mt-4 max-w-2xl text-lead text-body">{intro}</p>}
      </div>
      {action}
    </div>
  );
}

// Plain list of tools or tags, quiet on purpose.
export function TagList({ items, label, className = "" }) {
  return (
    <ul className={`flex flex-wrap gap-1.5 ${className}`} aria-label={label}>
      {items.map((item) => (
        <li
          key={item}
          className="rounded-md bg-ink/[0.06] px-2 py-1 text-sm text-body dark:bg-ink/10"
        >
          {item}
        </li>
      ))}
    </ul>
  );
}

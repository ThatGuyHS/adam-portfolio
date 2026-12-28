import React, { useEffect, useRef } from "react";
import Link from "next/link";

// Turns the plain text of a service description into paragraphs and lists:
// lines that start with "•" become list items, blank lines end a block.
function toBlocks(text = "") {
  const blocks = [];
  text.split("\n").forEach((line) => {
    const last = blocks[blocks.length - 1];
    if (line.startsWith("• ")) {
      const item = line.slice(2);
      if (last?.items) last.items.push(item);
      else blocks.push({ items: [item] });
    } else if (line.trim()) {
      blocks.push({ text: line });
    }
  });
  return blocks;
}

export default function Modal({ isOpen, onClose, title, content }) {
  const dialogRef = useRef(null);
  const titleId = "modal-title";

  useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused = document.activeElement;
    const dialog = dialogRef.current;
    const focusableSelector =
      'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

    // Move focus into the modal on open.
    const focusable = dialog
      ? Array.from(dialog.querySelectorAll(focusableSelector))
      : [];
    (focusable[0] || dialog)?.focus();

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab" || !dialog) return;

      // Basic focus trap: keep Tab cycling within the modal.
      const items = Array.from(dialog.querySelectorAll(focusableSelector));
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey) {
        if ([first, dialog].includes(document.activeElement) || !dialog.contains(document.activeElement)) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last || !dialog.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    // Keep the page behind the dialog still.
    const { overflow } = document.documentElement.style;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = overflow;
      document.removeEventListener("keydown", handleKeyDown);
      // Restore focus to the element that opened the modal.
      if (previouslyFocused && previouslyFocused.focus) {
        previouslyFocused.focus();
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
      <div
        className="absolute inset-0 bg-marker-ink/70"
        aria-hidden="true"
        onClick={onClose}
      />

      {/* The dialog itself scrolls, so the arrow keys work from the buttons,
          and the footer sticks so Close is always within reach. */}
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="relative max-h-full w-full max-w-2xl overflow-y-auto overscroll-contain rounded-xl border border-line bg-card"
      >
        <div className="px-5 pt-6 pb-8 sm:px-8 sm:pt-8">
          <h3
            id={titleId}
            className="font-display text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl"
          >
            {title}
          </h3>
          <div className="mt-5 space-y-4 leading-relaxed text-body">
            {toBlocks(content).map((block, index) =>
              block.items ? (
                <ul key={index} className="list-disc space-y-1.5 pl-5 marker:text-muted">
                  {block.items.map((item) => (
                    <li key={item} className="pl-1">
                      {item}
                    </li>
                  ))}
                </ul>
              ) : (
                <p key={index}>{block.text}</p>
              )
            )}
          </div>
        </div>
        <div className="sticky bottom-0 flex gap-3 border-t border-line bg-card px-5 py-4 sm:justify-end sm:px-8">
          <button
            type="button"
            className="btn btn-secondary flex-1 sm:flex-none"
            onClick={onClose}
          >
            Close
          </button>
          <Link href="/contact" className="btn btn-primary flex-1 sm:flex-none">
            Contact Me
          </Link>
        </div>
      </div>
    </div>
  );
}

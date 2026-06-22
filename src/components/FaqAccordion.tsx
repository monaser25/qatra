"use client";

import { useState, useRef, useEffect, ReactNode } from "react";

interface FaqItemData {
  q: string;
  a: ReactNode;
}

export function FaqAccordion({ items }: { items: FaqItemData[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="faq-list">
      {items.map((item, i) => (
        <FaqItem
          key={i}
          q={item.q}
          isOpen={openIndex === i}
          onToggle={() => setOpenIndex(openIndex === i ? null : i)}
        >
          {item.a}
        </FaqItem>
      ))}
    </div>
  );
}

function FaqItem({ q, isOpen, onToggle, children }: { q: string; isOpen: boolean; onToggle: () => void; children: ReactNode }) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [maxHeight, setMaxHeight] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (isOpen && contentRef.current) {
      setMaxHeight(`${contentRef.current.scrollHeight}px`);
    } else {
      setMaxHeight(undefined);
    }
  }, [isOpen]);

  return (
    <div className={`faq-item reveal ${isOpen ? "open" : ""}`}>
      <button className="faq-q" onClick={onToggle}>
        {q}
        <span className="faq-ic">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </span>
      </button>
      <div
        className="faq-a"
        ref={contentRef}
        style={{ maxHeight }}
      >
        <div className="faq-a-inner">{children}</div>
      </div>
    </div>
  );
}

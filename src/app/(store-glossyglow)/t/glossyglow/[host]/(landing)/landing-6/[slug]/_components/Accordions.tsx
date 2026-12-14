"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import styles from "../landing.module.css";

interface AccordionItem {
  title: string;
  html: string;
}

interface AccordionsProps {
  accordions?: AccordionItem[];
  faqList?: Array<[string, string]>;
}

export default function Accordions({ accordions = [], faqList = [] }: AccordionsProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const items = [
    ...accordions.map((item) => ({
      key: item.title,
      title: item.title,
      content: (
        <div
          className={styles.abody}
          dangerouslySetInnerHTML={{ __html: item.html }}
        />
      ),
    })),
    ...(faqList && faqList.length > 0
      ? [
          {
            key: "faq",
            title: "সাধারণ জিজ্ঞাসা (FAQ)",
            content: (
              <div className={styles.abody}>
                {faqList.map(([question, answer]) => (
                  <p key={question}>
                    <b>{question}</b>
                    <br />
                    {answer}
                  </p>
                ))}
              </div>
            ),
          },
        ]
      : []),
  ];

  if (items.length === 0) return null;

  const handleToggle = (index: number) => {
    setOpenIndex((current) => (current === index ? null : index));
  };

  return (
    <div className={styles.accwrap}>
      {items.map((item, index) => {
        const isOpen = openIndex === index;
        return (
          <div key={item.key || index} className={styles.acc}>
            <button
              type="button"
              className={styles.accBtn}
              onClick={() => handleToggle(index)}
              aria-expanded={isOpen}
              aria-controls={`accordion-panel-${index}`}
              id={`accordion-btn-${index}`}
            >
              <span>{item.title}</span>
              <span className={styles.accIcon} aria-hidden="true">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <line
                    x1="12"
                    y1="5"
                    x2="12"
                    y2="19"
                    className={`${styles.accVLine} ${
                      isOpen ? styles.accVLineOpen : ""
                    }`}
                  />
                </svg>
              </span>
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={`accordion-panel-${index}`}
                  role="region"
                  aria-labelledby={`accordion-btn-${index}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{
                    height: { duration: 0.35, ease: [0.33, 1, 0.68, 1] },
                    opacity: { duration: 0.25, ease: "easeInOut" },
                  }}
                  style={{ overflow: "hidden" }}
                >
                  {item.content}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

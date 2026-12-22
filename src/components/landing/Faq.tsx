"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { FAQ } from "@/lib/faq";
import s from "./landing.module.css";

// Accordion. Answers stay in the HTML (hidden, not removed) so search engines still read them.
export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  const reduce = useReducedMotion();
  return (
    <div className={s.faq}>
      {FAQ.map((f, i) => {
        const isOpen = open === i;
        const id = `faq-${i}`;
        return (
          <div key={f.q} className={`${s.faqItem} ${isOpen ? s.faqOpen : ""}`}>
            <h3>
              <button type="button" aria-expanded={isOpen} aria-controls={id} onClick={() => setOpen(isOpen ? null : i)}>
                <span>{f.q}</span>
                <motion.span className={s.plus} animate={{ rotate: isOpen ? 45 : 0 }} aria-hidden="true">
                  +
                </motion.span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={id}
                  key="a"
                  initial={reduce ? false : { height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                  className={s.faqA}
                >
                  <p>{f.a}</p>
                </motion.div>
              )}
            </AnimatePresence>
            {!isOpen && (
              <p id={id} hidden>
                {f.a}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}

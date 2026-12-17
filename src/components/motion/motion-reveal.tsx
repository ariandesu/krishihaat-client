'use client';

import { motion } from 'motion/react';
import type { CSSProperties, ReactNode } from 'react';

type RevealProps = {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** Seconds to wait before the entrance. */
  delay?: number;
  /** Play when the element scrolls into view, once. */
  inView?: boolean;
  /** Lift a little while hovered. */
  hover?: boolean;
  /** Starting offset in pixels. */
  y?: number;
  /** Starting scale. */
  scale?: number;
};

/** A fade-and-rise entrance for server-rendered content. Reduced motion is already handled by MotionConfig. */
export function MotionReveal({ children, className, style, delay = 0, inView = false, hover = false, y = 24, scale }: RevealProps) {
  return (
    <motion.div
      className={className}
      style={style}
      initial={{ opacity: 0, y, ...(scale !== undefined ? { scale } : {}) }}
      {...(inView
        ? { whileInView: { opacity: 1, y: 0, ...(scale !== undefined ? { scale: 1 } : {}) }, viewport: { once: true, amount: 0.2 } }
        : { animate: { opacity: 1, y: 0, ...(scale !== undefined ? { scale: 1 } : {}) } })}
      {...(hover ? { whileHover: { y: -6 } } : {})}
      transition={{ duration: 0.6, delay, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}

type ArticleProps = Omit<RevealProps, 'inView' | 'scale'>;

/** The same entrance on an article element, so a card keeps its own element and styles. */
export function MotionArticle({ children, className, style, delay = 0, hover = true, y = 32 }: ArticleProps) {
  return (
    <motion.article
      className={className}
      style={style}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      {...(hover ? { whileHover: { y: -6 } } : {})}
      transition={{ duration: 0.6, delay, ease: 'easeOut' }}
    >
      {children}
    </motion.article>
  );
}

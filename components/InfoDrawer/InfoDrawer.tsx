'use client';

import { useEffect, useState } from 'react';
import styles from './InfoDrawer.module.css';

interface InfoDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  lines: string[]; // paragraphs of info text
}

export default function InfoDrawer({
  isOpen,
  onClose,
  title,
  lines,
}: InfoDrawerProps) {
  const [displayedText, setDisplayedText] = useState('');
  const fullText = lines.join('\n\n');

  useEffect(() => {
    if (!isOpen) {
      setDisplayedText('');
      return;
    }
    let i = 0;
    const speed = 14; // ms per character — tune for faster/slower typing
    const timer = setInterval(() => {
      i += 1;
      setDisplayedText(fullText.slice(0, i));
      if (i >= fullText.length) clearInterval(timer);
    }, speed);
    return () => clearInterval(timer);
  }, [isOpen, fullText]);

  return (
    <>
      <div
        className={`${styles.overlay} ${isOpen ? styles.overlayOpen : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={`${styles.drawer} ${isOpen ? styles.drawerOpen : ''}`}
        role="dialog"
        aria-label={`${title} info`}
      >
        <div className={styles.paper}>
          <div className={styles.fold} />
          <button
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close"
          >
            ✕
          </button>
          <span className={styles.seal}>✦</span>
          <h2 className={styles.title}>{title}</h2>
          <pre className={styles.body}>
            {displayedText}
            {isOpen && displayedText.length < fullText.length && (
              <span className={styles.caret}>|</span>
            )}
          </pre>
        </div>
      </aside>
    </>
  );
}

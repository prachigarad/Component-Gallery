'use client';
import { useState } from 'react';
import BarcodeGenerator from '../components/BarcodeGenrator/BarcodeGenerator';
import Scheduler from '../components/ScedulerComp/Scheduler';
import InfoDrawer from '../components/InfoDrawer/InfoDrawer';
import styles from './page.module.css';
import KanbanBoard from '@/components/KanbanBoard/KanbanBoard';
import InvoiceGenerator from '@/components/Invoicegenerator/Invoicegenerator';

type View = 'home' | 'scheduler' | 'barcode' | 'kanban' | 'invoice';

const TOOLS: {
  key: View;
  title: string;
  desc: string;
  icon: string;
  info: string[];
}[] = [
  {
    key: 'scheduler',
    title: 'Scheduler',
    desc: 'Plan and manage schedules, shifts, and time slots in one place.',
    icon: '⏱',
    info: [
      'The Scheduler lays out your month, week, or day view so you can see every event at a glance.',
      'Use "New event" to add a booking, drag to reschedule, and switch views from the top-right toggle.',
    ],
  },
  {
    key: 'barcode',
    title: 'Barcode Generator',
    desc: 'Generate scannable barcodes for items, orders, or assets.',
    icon: '▥',
    info: [
      'The Barcode Generator turns any item code into a scannable barcode you can print or export.',
      'Type or paste a value, choose a format, and download the result for labels or packing slips.',
    ],
  },
  {
    key: 'kanban',
    title: 'Kanban Board',
    desc: 'Organize tasks and projects with a visual Kanban board.',
    icon: '🗂',
    info: [
      'The Kanban Board helps you visualize your workflow and track progress across tasks.',
      'Create columns for different stages, add cards for tasks, and move them as work progresses.',
    ],
  },
  {
    key: 'invoice',
    title: 'Invoice Generator',
    desc: 'Create, preview, and print professional invoices and receipts.',
    icon: '💰',
    info: [
      'Fill in your business details, client info, and line items to build a professional invoice.',
      'Hit "Download / Print PDF" to save or print a clean receipt — no extra software needed.',
    ],
  },
];

export default function SchedularPage() {
  const [view, setView] = useState<View>('home');
  const [infoOpen, setInfoOpen] = useState(false);
  const activeTool = TOOLS.find((t) => t.key === view);

  return (
    <main className={styles.main}>
      {/* ── drifting background orbs ── */}
      <div className={styles.orbs} aria-hidden="true">
        <div className={styles.orb1} />
        <div className={styles.orb2} />
        <div className={styles.orb3} />
        <div className={styles.orb4} />
        <div className={styles.orb5} />
      </div>

      {/* ── floating food SVGs ── */}
      <div className={styles.floaters} aria-hidden="true">
        {/* LEFT SIDE */}
        {/* avocado */}
        <svg
          className={`${styles.floater} ${styles.floatA}`}
          style={{ left: '1%', top: '8%', width: 66, animationDelay: '-1s' }}
          viewBox="0 0 66 76"
        >
          <ellipse cx="33" cy="42" rx="27" ry="32" fill="#4a7c3f" />
          <ellipse cx="33" cy="46" rx="18" ry="22" fill="#c8e6a0" />
          <ellipse cx="33" cy="50" rx="10" ry="12" fill="#6b3a1f" />
        </svg>

        {/* cherry tomatoes */}
        <svg
          className={`${styles.floater} ${styles.floatB}`}
          style={{ left: '0%', top: '38%', width: 60, animationDelay: '-3s' }}
          viewBox="0 0 60 64"
        >
          <circle cx="20" cy="40" r="15" fill="#e83030" />
          <circle cx="40" cy="44" r="13" fill="#c82020" />
          <path
            d="M20 25 Q18 13 24 7"
            stroke="#3a7a1a"
            strokeWidth="2.5"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M40 31 Q38 19 44 13"
            stroke="#3a7a1a"
            strokeWidth="2.5"
            fill="none"
            strokeLinecap="round"
          />
          <circle cx="16" cy="36" r="3" fill="rgba(255,255,255,0.28)" />
        </svg>

        {/* garlic */}
        <svg
          className={`${styles.floater} ${styles.floatC}`}
          style={{
            left: '2%',
            bottom: '18%',
            width: 50,
            animationDelay: '-5s',
          }}
          viewBox="0 0 50 60"
        >
          <ellipse cx="25" cy="36" rx="18" ry="18" fill="#f0ead6" />
          <path d="M15 36 Q13 22 25 18 Q37 22 35 36Z" fill="#e8dfc8" />
          <path
            d="M25 18 Q25 10 24 5"
            stroke="#6b9a3a"
            strokeWidth="2.5"
            fill="none"
            strokeLinecap="round"
          />
        </svg>

        {/* lemon */}
        <svg
          className={`${styles.floater} ${styles.floatA}`}
          style={{ left: '3%', top: '68%', width: 52, animationDelay: '-7s' }}
          viewBox="0 0 60 54"
        >
          <ellipse cx="30" cy="28" rx="26" ry="22" fill="#f5d000" />
          <ellipse cx="4" cy="28" rx="5" ry="4" fill="#f0ca00" />
          <ellipse cx="56" cy="28" rx="5" ry="4" fill="#f0ca00" />
          <line
            x1="30"
            y1="8"
            x2="30"
            y2="48"
            stroke="#e6be00"
            strokeWidth="1"
            opacity="0.4"
          />
          <line
            x1="10"
            y1="18"
            x2="50"
            y2="38"
            stroke="#e6be00"
            strokeWidth="1"
            opacity="0.4"
          />
        </svg>

        {/* RIGHT SIDE */}
        {/* chilli */}
        <svg
          className={`${styles.floater} ${styles.floatC}`}
          style={{ right: '2%', top: '6%', width: 40, animationDelay: '-2s' }}
          viewBox="0 0 44 90"
        >
          <path
            d="M22 10 Q28 6 30 2"
            stroke="#3a7a1a"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M22 10 Q36 28 34 60 Q32 80 22 82 Q12 80 10 60 Q8 28 22 10Z"
            fill="#e02020"
          />
        </svg>

        {/* basil leaf */}
        <svg
          className={`${styles.floater} ${styles.floatB}`}
          style={{ right: '1%', top: '35%', width: 54, animationDelay: '-4s' }}
          viewBox="0 0 56 68"
        >
          <ellipse
            cx="28"
            cy="36"
            rx="22"
            ry="28"
            fill="#2d7a2d"
            transform="rotate(-15 28 36)"
          />
          <path
            d="M28 64 Q28 20 28 8"
            stroke="#1a5a1a"
            strokeWidth="2"
            fill="none"
          />
          <path
            d="M28 42 Q14 30 12 18"
            stroke="#1a5a1a"
            strokeWidth="1.2"
            fill="none"
            opacity="0.7"
          />
          <path
            d="M28 34 Q40 24 42 14"
            stroke="#1a5a1a"
            strokeWidth="1.2"
            fill="none"
            opacity="0.7"
          />
        </svg>

        {/* mushroom */}
        <svg
          className={`${styles.floater} ${styles.floatA}`}
          style={{ right: '3%', top: '60%', width: 52, animationDelay: '-6s' }}
          viewBox="0 0 56 60"
        >
          <path d="M8 32 Q4 14 28 10 Q52 14 48 32Z" fill="#b87333" />
          <rect x="20" y="32" width="16" height="20" rx="4" fill="#f0dac8" />
          <circle cx="20" cy="22" r="3" fill="rgba(255,255,255,0.3)" />
        </svg>

        {/* olive oil drizzle */}
        <svg
          className={`${styles.floater} ${styles.floatC}`}
          style={{
            right: '4%',
            bottom: '10%',
            width: 32,
            animationDelay: '-8s',
          }}
          viewBox="0 0 34 80"
        >
          <path
            d="M17 0 Q26 22 24 52 Q22 70 17 80 Q12 70 10 52 Q8 22 17 0Z"
            fill="#c8a820"
            opacity="0.75"
          />
        </svg>
      </div>

      {/* ── page content ── */}
      <div className={styles.wrap}>
        {view === 'home' && (
          <>
            <div className={styles.hero}>
              <p className={styles.eyebrow}> Component Gallery Lab </p>
              <h1 className={styles.title}>Choose a Component</h1>
              <p className={styles.subtitle}>
                Everything you need to schedule and label, in two clicks.
              </p>
            </div>

            <div className={styles.grid}>
              {TOOLS.map((tool) => (
                <button
                  key={tool.key}
                  className={styles.card}
                  onClick={() => setView(tool.key)}
                >
                  <div className={styles.cardIcon}>{tool.icon}</div>
                  <h2 className={styles.cardTitle}>{tool.title}</h2>
                  <p className={styles.cardDesc}>{tool.desc}</p>
                  <span className={styles.cardLink}>Open →</span>
                </button>
              ))}
            </div>
          </>
        )}

        {view !== 'home' && activeTool && (
          <div>
            <div className={styles.detailHeader}>
              <button
                className={styles.backBtn}
                onClick={() => setView('home')}
              >
                ← Back to tools
              </button>
              <button
                className={styles.infoBtn}
                onClick={() => setInfoOpen(true)}
              >
                ✦ Info
              </button>
            </div>

            <div className={styles.detailPanel}>
              {view === 'scheduler' && <Scheduler />}
              {view === 'barcode' && <BarcodeGenerator />}
              {view === 'kanban' && <KanbanBoard />}
              {view === 'invoice' && <InvoiceGenerator />}
            </div>

            <InfoDrawer
              isOpen={infoOpen}
              onClose={() => setInfoOpen(false)}
              title={activeTool.title}
              lines={activeTool.info}
            />
          </div>
        )}
      </div>
    </main>
  );
}

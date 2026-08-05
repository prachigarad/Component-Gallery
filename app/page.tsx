'use client';

import { useState } from 'react';
import BarcodeGenerator from '../components/BarcodeGenrator/BarcodeGenerator';
import Scheduler from '../components/ScedulerComp/Scheduler';
import InfoDrawer from '../components/InfoDrawer/InfoDrawer';
import styles from './page.module.css';
import KanbanBoard from '@/components/KanbanBoard/KanbanBoard';

type View = 'home' | 'scheduler' | 'barcode' | 'kanban';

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
];

export default function SchedularPage() {
  const [view, setView] = useState<View>('home');
  const [infoOpen, setInfoOpen] = useState(false);

  const activeTool = TOOLS.find((t) => t.key === view);

  return (
    <main className={styles.main}>
      <div className={styles.wrap}>
        {view === 'home' && (
          <>
            <div className={styles.hero}>
              <div className={styles.stripes} aria-hidden="true">
                {Array.from({ length: 24 }).map((_, i) => (
                  <span key={i} />
                ))}
              </div>
              <p className={styles.eyebrow}>Ops Toolkit</p>
              <h1 className={styles.title}>Choose a tool</h1>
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

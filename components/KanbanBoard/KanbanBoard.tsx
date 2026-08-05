import React, { useEffect, useRef, useState } from 'react';
import styles from './KanbanBoard.module.css';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export type Priority = 'low' | 'medium' | 'high';

export interface KanbanCard {
  id: string;
  title: string;
  description?: string;
  priority: Priority;
  dueDate?: string; // ISO date string
  labels?: string[];
}

export interface KanbanColumn {
  id: string;
  title: string;
  cardIds: string[];
  wipLimit?: number;
  accent?: string; // hex color for the column's identity stripe
}

export interface BoardData {
  columns: KanbanColumn[];
  cards: Record<string, KanbanCard>;
}

/* ------------------------------------------------------------------ */
/*  Default seed data                                                  */
/* ------------------------------------------------------------------ */

const uid = () => Math.random().toString(36).slice(2, 10);

const DEFAULT_BOARD: BoardData = {
  columns: [
    {
      id: 'col-backlog',
      title: 'Backlog',
      cardIds: ['c1', 'c2'],
      accent: '#8b8fa3',
    },
    {
      id: 'col-progress',
      title: 'In Progress',
      cardIds: ['c3'],
      wipLimit: 3,
      accent: '#5b5fef',
    },
    { id: 'col-review', title: 'Review', cardIds: [], accent: '#e0a63a' },
    { id: 'col-done', title: 'Done', cardIds: ['c4'], accent: '#39b579' },
  ],
  cards: {
    c1: {
      id: 'c1',
      title: 'Define API contract',
      priority: 'medium',
      labels: ['backend'],
    },
    c2: {
      id: 'c2',
      title: 'Sketch onboarding flow',
      priority: 'low',
      labels: ['design'],
    },
    c3: {
      id: 'c3',
      title: 'Build column drag-and-drop',
      priority: 'high',
      description: 'Native HTML5 DnD, no external library.',
      labels: ['frontend'],
      dueDate: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
    },
    c4: {
      id: 'c4',
      title: 'Project scaffolding',
      priority: 'low',
      labels: ['setup'],
    },
  },
};

const STORAGE_KEY = 'kanban-board-state';

const PRIORITY_LABEL: Record<Priority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

/* ------------------------------------------------------------------ */
/*  Root component                                                     */
/* ------------------------------------------------------------------ */

export interface KanbanBoardProps {
  initialData?: BoardData;
  persistKey?: string | null; // pass null to disable localStorage persistence
}

export default function KanbanBoard({
  initialData,
  persistKey = STORAGE_KEY,
}: KanbanBoardProps) {
  const [board, setBoard] = useState<BoardData>(() => {
    if (persistKey) {
      try {
        const saved = localStorage.getItem(persistKey);
        if (saved) return JSON.parse(saved) as BoardData;
      } catch {
        /* ignore corrupt storage */
      }
    }
    return initialData ?? DEFAULT_BOARD;
  });

  const [activeCard, setActiveCard] = useState<KanbanCard | null>(null);
  const [draggingCardId, setDraggingCardId] = useState<string | null>(null);
  const [dragOverColId, setDragOverColId] = useState<string | null>(null);

  useEffect(() => {
    if (!persistKey) return;
    try {
      localStorage.setItem(persistKey, JSON.stringify(board));
    } catch {
      /* storage full or unavailable — fail silently */
    }
  }, [board, persistKey]);

  /* ---------------------------- mutations --------------------------- */

  const addCard = (colId: string, title: string) => {
    const id = uid();
    setBoard((prev) => ({
      columns: prev.columns.map((c) =>
        c.id === colId ? { ...c, cardIds: [...c.cardIds, id] } : c
      ),
      cards: { ...prev.cards, [id]: { id, title, priority: 'medium' } },
    }));
  };

  const deleteCard = (cardId: string) => {
    setBoard((prev) => {
      const cards = { ...prev.cards };
      delete cards[cardId];
      return {
        columns: prev.columns.map((c) => ({
          ...c,
          cardIds: c.cardIds.filter((id) => id !== cardId),
        })),
        cards,
      };
    });
    setActiveCard(null);
  };

  const updateCard = (cardId: string, patch: Partial<KanbanCard>) => {
    setBoard((prev) => ({
      ...prev,
      cards: { ...prev.cards, [cardId]: { ...prev.cards[cardId], ...patch } },
    }));
  };

  const addColumn = (title: string) => {
    setBoard((prev) => ({
      ...prev,
      columns: [
        ...prev.columns,
        { id: uid(), title, cardIds: [], accent: '#8b8fa3' },
      ],
    }));
  };

  const renameColumn = (colId: string, title: string) => {
    setBoard((prev) => ({
      ...prev,
      columns: prev.columns.map((c) => (c.id === colId ? { ...c, title } : c)),
    }));
  };

  const deleteColumn = (colId: string) => {
    setBoard((prev) => {
      const col = prev.columns.find((c) => c.id === colId);
      const cards = { ...prev.cards };
      col?.cardIds.forEach((id) => delete cards[id]);
      return {
        columns: prev.columns.filter((c) => c.id !== colId),
        cards,
      };
    });
  };

  const moveCard = (cardId: string, toColId: string, toIndex: number) => {
    setBoard((prev) => {
      const fromCol = prev.columns.find((c) => c.cardIds.includes(cardId));
      if (!fromCol) return prev;

      const columns = prev.columns.map((c) => {
        if (c.id === fromCol.id && c.id === toColId) {
          const without = c.cardIds.filter((id) => id !== cardId);
          without.splice(toIndex, 0, cardId);
          return { ...c, cardIds: without };
        }
        if (c.id === fromCol.id) {
          return { ...c, cardIds: c.cardIds.filter((id) => id !== cardId) };
        }
        if (c.id === toColId) {
          const next = [...c.cardIds];
          next.splice(toIndex, 0, cardId);
          return { ...c, cardIds: next };
        }
        return c;
      });

      return { ...prev, columns };
    });
  };

  /* ------------------------------ drag ------------------------------ */

  const handleDrop = (colId: string, index: number) => {
    if (draggingCardId) moveCard(draggingCardId, colId, index);
    setDraggingCardId(null);
    setDragOverColId(null);
  };

  return (
    <div className={styles.board}>
      {board.columns.map((col) => (
        <Column
          key={col.id}
          column={col}
          cards={col.cardIds.map((id) => board.cards[id]).filter(Boolean)}
          isDragOver={dragOverColId === col.id}
          draggingCardId={draggingCardId}
          onDragStartCard={setDraggingCardId}
          onDragEnterColumn={() => setDragOverColId(col.id)}
          onDropAt={(index) => handleDrop(col.id, index)}
          onOpenCard={setActiveCard}
          onAddCard={(title) => addCard(col.id, title)}
          onRename={(title) => renameColumn(col.id, title)}
          onDeleteColumn={() => deleteColumn(col.id)}
        />
      ))}
      <AddColumnForm onAdd={addColumn} />

      {activeCard && (
        <CardDetailModal
          card={board.cards[activeCard.id] ?? activeCard}
          onClose={() => setActiveCard(null)}
          onSave={(patch) => updateCard(activeCard.id, patch)}
          onDelete={() => deleteCard(activeCard.id)}
        />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Column                                                             */
/* ------------------------------------------------------------------ */

interface ColumnProps {
  column: KanbanColumn;
  cards: KanbanCard[];
  isDragOver: boolean;
  draggingCardId: string | null;
  onDragStartCard: (id: string) => void;
  onDragEnterColumn: () => void;
  onDropAt: (index: number) => void;
  onOpenCard: (card: KanbanCard) => void;
  onAddCard: (title: string) => void;
  onRename: (title: string) => void;
  onDeleteColumn: () => void;
}

function Column({
  column,
  cards,
  isDragOver,
  draggingCardId,
  onDragStartCard,
  onDragEnterColumn,
  onDropAt,
  onOpenCard,
  onAddCard,
  onRename,
  onDeleteColumn,
}: ColumnProps) {
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(column.title);
  const [showAddForm, setShowAddForm] = useState(false);
  const [overIndex, setOverIndex] = useState<number | null>(null);

  const overLimit = !!column.wipLimit && cards.length > column.wipLimit;

  const commitTitle = () => {
    setEditingTitle(false);
    const trimmed = titleDraft.trim();
    if (trimmed && trimmed !== column.title) onRename(trimmed);
    else setTitleDraft(column.title);
  };

  return (
    <div
      className={`${styles.column} ${isDragOver ? styles.columnDragOver : ''}`}
      style={{ ['--accent' as any]: column.accent ?? '#8b8fa3' }}
      onDragOver={(e) => {
        e.preventDefault();
        onDragEnterColumn();
      }}
      onDrop={(e) => {
        e.preventDefault();
        onDropAt(overIndex ?? cards.length);
        setOverIndex(null);
      }}
    >
      <div className={styles.columnHeader}>
        <span className={styles.columnStripe} aria-hidden />
        {editingTitle ? (
          <input
            className={styles.titleInput}
            value={titleDraft}
            autoFocus
            onChange={(e) => setTitleDraft(e.target.value)}
            onBlur={commitTitle}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitTitle();
              if (e.key === 'Escape') {
                setTitleDraft(column.title);
                setEditingTitle(false);
              }
            }}
          />
        ) : (
          <h3
            className={styles.columnTitle}
            onClick={() => setEditingTitle(true)}
            title="Rename column"
          >
            {column.title}
          </h3>
        )}
        <span
          className={`${styles.count} ${overLimit ? styles.countOver : ''}`}
        >
          {cards.length}
          {column.wipLimit ? ` / ${column.wipLimit}` : ''}
        </span>
        <button
          className={styles.iconBtn}
          aria-label={`Delete ${column.title} column`}
          onClick={() => {
            if (confirm(`Delete column "${column.title}" and all its cards?`))
              onDeleteColumn();
          }}
        >
          ×
        </button>
      </div>

      {overLimit && <div className={styles.wipWarning}>WIP limit exceeded</div>}

      <div className={styles.cardList}>
        {cards.map((card, i) => (
          <React.Fragment key={card.id}>
            <DropSlot
              active={draggingCardId != null && overIndex === i}
              onDragEnter={() => setOverIndex(i)}
            />
            <CardItem
              card={card}
              isDragging={draggingCardId === card.id}
              onDragStart={() => onDragStartCard(card.id)}
              onDragEnd={() => setOverIndex(null)}
              onOpen={() => onOpenCard(card)}
            />
          </React.Fragment>
        ))}
        <DropSlot
          active={draggingCardId != null && overIndex === cards.length}
          onDragEnter={() => setOverIndex(cards.length)}
        />
      </div>

      {showAddForm ? (
        <QuickAddForm
          onSubmit={(title) => {
            onAddCard(title);
            setShowAddForm(false);
          }}
          onCancel={() => setShowAddForm(false)}
        />
      ) : (
        <button
          className={styles.addCardBtn}
          onClick={() => setShowAddForm(true)}
        >
          + Add card
        </button>
      )}
    </div>
  );
}

/* A thin invisible zone between cards that becomes the drop target. */
function DropSlot({
  active,
  onDragEnter,
}: {
  active: boolean;
  onDragEnter: () => void;
}) {
  return (
    <div
      className={`${styles.dropSlot} ${active ? styles.dropSlotActive : ''}`}
      onDragEnter={onDragEnter}
      onDragOver={(e) => e.preventDefault()}
    />
  );
}

/* ------------------------------------------------------------------ */
/*  Card                                                                */
/* ------------------------------------------------------------------ */

function CardItem({
  card,
  isDragging,
  onDragStart,
  onDragEnd,
  onOpen,
}: {
  card: KanbanCard;
  isDragging: boolean;
  onDragStart: () => void;
  onDragEnd: () => void;
  onOpen: () => void;
}) {
  const overdue = card.dueDate
    ? new Date(card.dueDate) < new Date(new Date().toDateString())
    : false;

  return (
    <div
      className={`${styles.card} ${isDragging ? styles.cardDragging : ''}`}
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onClick={onOpen}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => (e.key === 'Enter' ? onOpen() : undefined)}
    >
      <div className={styles.cardTop}>
        <span
          className={`${styles.priorityDot} ${styles['priority_' + card.priority]}`}
        />
        <p className={styles.cardTitle}>{card.title}</p>
      </div>
      {(card.labels?.length || card.dueDate) && (
        <div className={styles.cardMeta}>
          {card.labels?.map((l) => (
            <span key={l} className={styles.label}>
              {l}
            </span>
          ))}
          {card.dueDate && (
            <span
              className={`${styles.dueDate} ${overdue ? styles.dueDateLate : ''}`}
            >
              {card.dueDate}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Card detail modal                                                  */
/* ------------------------------------------------------------------ */

function CardDetailModal({
  card,
  onClose,
  onSave,
  onDelete,
}: {
  card: KanbanCard;
  onClose: () => void;
  onSave: (patch: Partial<KanbanCard>) => void;
  onDelete: () => void;
}) {
  const [title, setTitle] = useState(card.title);
  const [description, setDescription] = useState(card.description ?? '');
  const [priority, setPriority] = useState<Priority>(card.priority);
  const [dueDate, setDueDate] = useState(card.dueDate ?? '');
  const [labelsText, setLabelsText] = useState((card.labels ?? []).join(', '));
  const overlayRef = useRef<HTMLDivElement>(null);

  const save = () => {
    onSave({
      title: title.trim() || card.title,
      description: description.trim() || undefined,
      priority,
      dueDate: dueDate || undefined,
      labels: labelsText
        .split(',')
        .map((l) => l.trim())
        .filter(Boolean),
    });
    onClose();
  };

  return (
    <div
      className={styles.overlay}
      ref={overlayRef}
      onMouseDown={(e) => {
        if (e.target === overlayRef.current) onClose();
      }}
    >
      <div className={styles.modal} role="dialog" aria-modal="true">
        <label className={styles.fieldLabel}>
          Title
          <input
            className={styles.fieldInput}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            autoFocus
          />
        </label>

        <label className={styles.fieldLabel}>
          Description
          <textarea
            className={styles.fieldTextarea}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            placeholder="Add more detail…"
          />
        </label>

        <div className={styles.fieldRow}>
          <label className={styles.fieldLabel}>
            Priority
            <select
              className={styles.fieldInput}
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
            >
              {(Object.keys(PRIORITY_LABEL) as Priority[]).map((p) => (
                <option key={p} value={p}>
                  {PRIORITY_LABEL[p]}
                </option>
              ))}
            </select>
          </label>

          <label className={styles.fieldLabel}>
            Due date
            <input
              type="date"
              className={styles.fieldInput}
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </label>
        </div>

        <label className={styles.fieldLabel}>
          Labels <span className={styles.hint}>(comma separated)</span>
          <input
            className={styles.fieldInput}
            value={labelsText}
            onChange={(e) => setLabelsText(e.target.value)}
            placeholder="frontend, urgent"
          />
        </label>

        <div className={styles.modalActions}>
          <button className={styles.dangerBtn} onClick={onDelete}>
            Delete card
          </button>
          <div className={styles.modalActionsRight}>
            <button className={styles.secondaryBtn} onClick={onClose}>
              Cancel
            </button>
            <button className={styles.primaryBtn} onClick={save}>
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Small forms                                                        */
/* ------------------------------------------------------------------ */

function QuickAddForm({
  onSubmit,
  onCancel,
}: {
  onSubmit: (title: string) => void;
  onCancel: () => void;
}) {
  const [value, setValue] = useState('');
  return (
    <form
      className={styles.quickAddForm}
      onSubmit={(e) => {
        e.preventDefault();
        if (value.trim()) onSubmit(value.trim());
      }}
    >
      <textarea
        className={styles.quickAddInput}
        autoFocus
        rows={2}
        placeholder="Card title…"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            if (value.trim()) onSubmit(value.trim());
          }
          if (e.key === 'Escape') onCancel();
        }}
      />
      <div className={styles.quickAddActions}>
        <button type="submit" className={styles.primaryBtn}>
          Add
        </button>
        <button
          type="button"
          className={styles.secondaryBtn}
          onClick={onCancel}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

function AddColumnForm({ onAdd }: { onAdd: (title: string) => void }) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState('');

  if (!open) {
    return (
      <button className={styles.addColumnBtn} onClick={() => setOpen(true)}>
        + Add column
      </button>
    );
  }

  return (
    <form
      className={styles.addColumnForm}
      onSubmit={(e) => {
        e.preventDefault();
        if (value.trim()) {
          onAdd(value.trim());
          setValue('');
          setOpen(false);
        }
      }}
    >
      <input
        className={styles.fieldInput}
        autoFocus
        placeholder="Column name…"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
      />
      <div className={styles.quickAddActions}>
        <button type="submit" className={styles.primaryBtn}>
          Add
        </button>
        <button
          type="button"
          className={styles.secondaryBtn}
          onClick={() => setOpen(false)}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

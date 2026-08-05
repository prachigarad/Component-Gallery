'use client';
import { useState, useRef } from 'react';
import styles from './Invoicegenerator.module.css';

interface LineItem {
  id: string;
  description: string;
  qty: number;
  rate: number;
}

interface InvoiceData {
  invoiceNumber: string;
  date: string;
  dueDate: string;
  fromName: string;
  fromEmail: string;
  fromAddress: string;
  toName: string;
  toEmail: string;
  toAddress: string;
  notes: string;
  taxRate: number;
}

const newItem = (): LineItem => ({
  id: crypto.randomUUID(),
  description: '',
  qty: 1,
  rate: 0,
});

const today = () => new Date().toISOString().split('T')[0];
const dueIn = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
};

export default function InvoiceGenerator() {
  const printRef = useRef<HTMLDivElement>(null);

  const [items, setItems] = useState<LineItem[]>([newItem()]);
  const [form, setForm] = useState<InvoiceData>({
    invoiceNumber: 'INV-001',
    date: today(),
    dueDate: dueIn(30),
    fromName: '',
    fromEmail: '',
    fromAddress: '',
    toName: '',
    toEmail: '',
    toAddress: '',
    notes: '',
    taxRate: 0,
  });

  /* ── computed totals ── */
  const subtotal = items.reduce((s, i) => s + i.qty * i.rate, 0);
  const taxAmt = subtotal * (form.taxRate / 100);
  const total = subtotal + taxAmt;
  const fmt = (n: number) =>
    n.toLocaleString('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    });

  /* ── form helpers ── */
  const setField = (key: keyof InvoiceData, val: string | number) =>
    setForm((f) => ({ ...f, [key]: val }));

  const setItem = (id: string, key: keyof LineItem, val: string | number) =>
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, [key]: val } : it))
    );

  const addItem = () => setItems((prev) => [...prev, newItem()]);
  const removeItem = (id: string) =>
    setItems((prev) =>
      prev.length > 1 ? prev.filter((it) => it.id !== id) : prev
    );

  /* ── print ── */
  const handlePrint = () => window.print();

  return (
    <div className={styles.root}>
      {/* ═══════════════════════════════
          EDITOR PANEL (left / top)
      ═══════════════════════════════ */}
      <div className={styles.editor}>
        {/* Meta row */}
        <section className={styles.section}>
          <h3 className={styles.sectionLabel}>Invoice details</h3>
          <div className={styles.row3}>
            <label className={styles.field}>
              <span>Invoice #</span>
              <input
                value={form.invoiceNumber}
                onChange={(e) => setField('invoiceNumber', e.target.value)}
              />
            </label>
            <label className={styles.field}>
              <span>Date</span>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setField('date', e.target.value)}
              />
            </label>
            <label className={styles.field}>
              <span>Due date</span>
              <input
                type="date"
                value={form.dueDate}
                onChange={(e) => setField('dueDate', e.target.value)}
              />
            </label>
          </div>
        </section>

        {/* From / To */}
        <section className={styles.section}>
          <div className={styles.row2}>
            <div>
              <h3 className={styles.sectionLabel}>From</h3>
              <label className={styles.field}>
                <span>Name / Business</span>
                <input
                  placeholder="Your business name"
                  value={form.fromName}
                  onChange={(e) => setField('fromName', e.target.value)}
                />
              </label>
              <label className={styles.field}>
                <span>Email</span>
                <input
                  placeholder="you@example.com"
                  value={form.fromEmail}
                  onChange={(e) => setField('fromEmail', e.target.value)}
                />
              </label>
              <label className={styles.field}>
                <span>Address</span>
                <textarea
                  rows={2}
                  placeholder="Street, City, PIN"
                  value={form.fromAddress}
                  onChange={(e) => setField('fromAddress', e.target.value)}
                />
              </label>
            </div>
            <div>
              <h3 className={styles.sectionLabel}>Bill to</h3>
              <label className={styles.field}>
                <span>Client name</span>
                <input
                  placeholder="Client business name"
                  value={form.toName}
                  onChange={(e) => setField('toName', e.target.value)}
                />
              </label>
              <label className={styles.field}>
                <span>Email</span>
                <input
                  placeholder="client@example.com"
                  value={form.toEmail}
                  onChange={(e) => setField('toEmail', e.target.value)}
                />
              </label>
              <label className={styles.field}>
                <span>Address</span>
                <textarea
                  rows={2}
                  placeholder="Street, City, PIN"
                  value={form.toAddress}
                  onChange={(e) => setField('toAddress', e.target.value)}
                />
              </label>
            </div>
          </div>
        </section>

        {/* Line items */}
        <section className={styles.section}>
          <h3 className={styles.sectionLabel}>Line items</h3>
          <div className={styles.itemsHeader}>
            <span className={styles.colDesc}>Description</span>
            <span className={styles.colNum}>Qty</span>
            <span className={styles.colNum}>Rate (₹)</span>
            <span className={styles.colNum}>Amount</span>
            <span className={styles.colDel} />
          </div>

          {items.map((item) => (
            <div key={item.id} className={styles.itemRow}>
              <input
                className={styles.colDesc}
                placeholder="Item or service"
                value={item.description}
                onChange={(e) =>
                  setItem(item.id, 'description', e.target.value)
                }
              />
              <input
                className={styles.colNum}
                type="number"
                min={0}
                value={item.qty}
                onChange={(e) =>
                  setItem(item.id, 'qty', parseFloat(e.target.value) || 0)
                }
              />
              <input
                className={styles.colNum}
                type="number"
                min={0}
                step="0.01"
                value={item.rate}
                onChange={(e) =>
                  setItem(item.id, 'rate', parseFloat(e.target.value) || 0)
                }
              />
              <span className={`${styles.colNum} ${styles.lineAmt}`}>
                {fmt(item.qty * item.rate)}
              </span>
              <button
                className={styles.colDel}
                onClick={() => removeItem(item.id)}
                aria-label="Remove item"
              >
                ✕
              </button>
            </div>
          ))}

          <button className={styles.addItem} onClick={addItem}>
            + Add line item
          </button>
        </section>

        {/* Tax + Notes */}
        <section className={styles.section}>
          <div className={styles.row2}>
            <label className={styles.field}>
              <span>Notes / payment terms</span>
              <textarea
                rows={3}
                placeholder="Bank details, thank-you note, terms…"
                value={form.notes}
                onChange={(e) => setField('notes', e.target.value)}
              />
            </label>
            <label className={styles.field}>
              <span>Tax / GST (%)</span>
              <input
                type="number"
                min={0}
                max={100}
                step="0.5"
                value={form.taxRate}
                onChange={(e) =>
                  setField('taxRate', parseFloat(e.target.value) || 0)
                }
              />
            </label>
          </div>
        </section>

        <button className={styles.printBtn} onClick={handlePrint}>
          ⬇ Download / Print PDF
        </button>
      </div>

      {/* ═══════════════════════════════
          LIVE PREVIEW (right / bottom)
      ═══════════════════════════════ */}
      <div className={styles.previewWrap}>
        <p className={styles.previewLabel}>Live preview</p>

        <div className={styles.receipt} ref={printRef} id="invoice-print">
          {/* Receipt header */}
          <div className={styles.receiptHeader}>
            <div>
              <p className={styles.receiptBrand}>
                {form.fromName || 'Your Business'}
              </p>
              <p className={styles.receiptMeta}>{form.fromEmail}</p>
              <p
                className={styles.receiptMeta}
                style={{ whiteSpace: 'pre-line' }}
              >
                {form.fromAddress}
              </p>
            </div>
            <div className={styles.receiptInvoiceMeta}>
              <p className={styles.receiptInvoiceNum}>{form.invoiceNumber}</p>
              <p className={styles.receiptMeta}>Issued: {form.date}</p>
              <p className={styles.receiptMeta}>Due: {form.dueDate}</p>
            </div>
          </div>

          <div className={styles.receiptDivider} />

          {/* Bill to */}
          <div className={styles.receiptBillTo}>
            <p className={styles.receiptBillLabel}>Bill to</p>
            <p className={styles.receiptBillName}>
              {form.toName || 'Client Name'}
            </p>
            <p className={styles.receiptMeta}>{form.toEmail}</p>
            <p
              className={styles.receiptMeta}
              style={{ whiteSpace: 'pre-line' }}
            >
              {form.toAddress}
            </p>
          </div>

          <div className={styles.receiptDivider} />

          {/* Items table */}
          <table className={styles.receiptTable}>
            <thead>
              <tr>
                <th className={styles.thDesc}>Description</th>
                <th className={styles.thNum}>Qty</th>
                <th className={styles.thNum}>Rate</th>
                <th className={styles.thNum}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it) => (
                <tr key={it.id}>
                  <td className={styles.tdDesc}>{it.description || '—'}</td>
                  <td className={styles.tdNum}>{it.qty}</td>
                  <td className={styles.tdNum}>{fmt(it.rate)}</td>
                  <td className={styles.tdNum}>{fmt(it.qty * it.rate)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className={styles.receiptDivider} />

          {/* Totals */}
          <div className={styles.totals}>
            <div className={styles.totalRow}>
              <span>Subtotal</span>
              <span>{fmt(subtotal)}</span>
            </div>
            {form.taxRate > 0 && (
              <div className={styles.totalRow}>
                <span>Tax / GST ({form.taxRate}%)</span>
                <span>{fmt(taxAmt)}</span>
              </div>
            )}
            <div className={`${styles.totalRow} ${styles.totalFinal}`}>
              <span>Total due</span>
              <span>{fmt(total)}</span>
            </div>
          </div>

          {/* Notes */}
          {form.notes && (
            <>
              <div className={styles.receiptDivider} />
              <p className={styles.receiptNoteLabel}>Notes</p>
              <p className={styles.receiptNote}>{form.notes}</p>
            </>
          )}

          <div className={styles.receiptFooter}>
            Thank you for your business.
          </div>
        </div>
      </div>
    </div>
  );
}

'use client';
import {
  useState,
  useRef,
  useEffect,
  useCallback,
  KeyboardEvent,
  ChangeEvent,
} from 'react';
import styles from './BarcodeGernerator.module.css';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type BarcodeTypeValue = 'CODE128' | 'EAN13' | 'QR';

interface BarcodeTypeOption {
  value: BarcodeTypeValue;
  label: string;
}

interface DrawOptions {
  barWidth?: number;
  height?: number;
}

// this is the key addition — exported so any parent can type its props too
export interface BarcodeGeneratorProps {
  /** pre-fill the input on mount */
  defaultValue?: string;

  /** lock the barcode type — hides the select dropdown when passed */
  defaultType?: BarcodeTypeValue;

  /** bar width in px — default 2 */
  barWidth?: number;

  /** bar height in px — default 80 */
  barHeight?: number;

  /** fires every time a barcode is successfully drawn */
  onGenerate?: (value: string, dataUrl: string) => void;

  /** fires when the user clicks Download */
  onDownload?: (value: string) => void;

  /** hides Download + Copy buttons — useful when parent handles those */
  hideActions?: boolean;

  /** strips the dark wrapper + card — use when composing inside another card */
  bare?: boolean;
}

// ---------------------------------------------------------------------------
// CODE128B character map — built once at module load
// ---------------------------------------------------------------------------

const CHAR_MAP: Record<string, string> = (() => {
  const patterns: string[] = [
    '11011001100',
    '11001101100',
    '11001100110',
    '10010011000',
    '10010001100',
    '10001001100',
    '10011001000',
    '10011000100',
    '10001100100',
    '11001001000',
    '11001000100',
    '11000100100',
    '10110011100',
    '10011011100',
    '10011001110',
    '10111001100',
    '10011101100',
    '10011100110',
    '11001110010',
    '11001011100',
    '11001001110',
    '11011100100',
    '11001110100',
    '11101101110',
    '11101001100',
    '11100101100',
    '11100100110',
    '11101100100',
    '11100110100',
    '11100110010',
    '11011011000',
    '11011000110',
    '11000110110',
    '10100011000',
    '10001011000',
    '10001000110',
    '10110001000',
    '10001101000',
    '10001100010',
    '11010001000',
    '11000101000',
    '11000100010',
    '10110111000',
    '10110001110',
    '10001101110',
    '10111011000',
    '10111000110',
    '10001110110',
    '11101110110',
    '11010001110',
    '11000101110',
    '11011101000',
    '11011100010',
    '11011101110',
    '11101011000',
    '11101000110',
    '11100010110',
    '11010111000',
    '11010001110',
    '11001010010',
    '10001011100',
    '10100001100',
    '10010001100',
    '11010000100',
    '10100011100',
    '10010011100',
    '10111011100',
    '11101011100',
    '11001001110',
    '11001010110',
    '11010011010',
    '11010010110',
    '11010110010',
    '10001000010',
    '10010001010',
    '10110010010',
    '11010110100',
    '10001000100',
    '10001000110',
    '10110100010',
    '10110100100',
    '10110010100',
    '10011010010',
    '10011010100',
    '10001101010',
    '10001101100',
    '10001100110',
    '10011001010',
    '11011010010',
    '11011001010',
    '11011010100',
    '10001101100',
  ];

  const map: Record<string, string> = {};
  for (let i = 0; i < 96; i++) {
    map[String.fromCharCode(i + 32)] = patterns[i] ?? '10110011100';
  }
  return map;
})();

// ---------------------------------------------------------------------------
// Pure helpers
// ---------------------------------------------------------------------------

function encodeCode128(text: string): string {
  let bits = '11010010000'; // START B
  let checksum = 104;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const pattern = CHAR_MAP[ch];
    if (!pattern)
      throw new Error(`Unsupported character: "${ch}" (only printable ASCII)`);
    bits += pattern;
    checksum += (ch.charCodeAt(0) - 32) * (i + 1);
  }

  bits += Object.values(CHAR_MAP)[checksum % 103] ?? '10110011100';
  bits += '1100011101011'; // STOP
  return bits;
}

function drawBarcode(
  canvas: HTMLCanvasElement,
  text: string,
  { barWidth = 2, height = 80 }: DrawOptions = {}
): void {
  const bits = encodeCode128(text);

  canvas.width = bits.length * barWidth + 40;
  canvas.height = height + 32;

  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#000000';
  for (let i = 0; i < bits.length; i++) {
    if (bits[i] === '1') ctx.fillRect(20 + i * barWidth, 10, barWidth, height);
  }

  ctx.fillStyle = '#111111';
  ctx.font = "11px 'Courier New', monospace";
  ctx.textAlign = 'center';
  ctx.fillText(text, canvas.width / 2, height + 26);
}

// ---------------------------------------------------------------------------
// Static data
// ---------------------------------------------------------------------------

const BARCODE_TYPES: BarcodeTypeOption[] = [
  { value: 'CODE128', label: 'CODE128' },
  { value: 'EAN13', label: 'EAN-13 (demo)' },
  { value: 'QR', label: 'QR (demo)' },
];

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function BarcodeGenerator({
  defaultValue = '',
  defaultType = 'CODE128',
  barWidth = 2,
  barHeight = 80,
  onGenerate,
  onDownload,
  hideActions = false,
  bare = false,
}: BarcodeGeneratorProps) {
  const [inputVal, setInputVal] = useState<string>(defaultValue);
  const [barcodeType, setBarcodeType] = useState<BarcodeTypeValue>(defaultType);
  const [generated, setGenerated] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [showToast, setShowToast] = useState<boolean>(false);

  // sync if parent drives defaultValue from outside (e.g. selecting a product)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setInputVal(defaultValue);
    setGenerated(false);
    setError(null);
  }, [defaultValue]);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleGenerate = useCallback(() => {
    setError(null);

    const val = inputVal.trim();
    if (!val) {
      setError('Enter something to encode first.');
      return;
    }

    if (!canvasRef.current) return;

    try {
      drawBarcode(canvasRef.current, val, { barWidth, height: barHeight });
      setGenerated(true);
      // give parent the raw data URL — they can save it, send it, display it
      onGenerate?.(val, canvasRef.current.toDataURL('image/png'));
    } catch (err) {
      setError((err as Error).message);
      setGenerated(false);
    }
  }, [inputVal, barWidth, barHeight, onGenerate]);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleGenerate();
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    setInputVal(e.target.value);
    setGenerated(false);
    setError(null);
  };

  const handleTypeChange = (e: ChangeEvent<HTMLSelectElement>) => {
    setBarcodeType(e.target.value as BarcodeTypeValue);
  };

  const handleDownload = () => {
    if (!canvasRef.current) return;
    onDownload?.(inputVal.trim());
    const link = document.createElement('a');
    link.download = `barcode-${Date.now()}.png`;
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
  };

  const handleCopy = () => {
    if (!canvasRef.current) return;

    canvasRef.current.toBlob(async (blob) => {
      if (!blob) return;
      try {
        await navigator.clipboard.write([
          new ClipboardItem({ 'image/png': blob }),
        ]);
        if (toastTimer.current) clearTimeout(toastTimer.current);
        setShowToast(true);
        toastTimer.current = setTimeout(() => setShowToast(false), 1900);
      } catch {
        setError('Clipboard copy failed — try downloading instead.');
      }
    });
  };

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  // inner JSX — shared between bare and wrapped modes
  const inner = (
    <>
      <div className={styles.header}>
        <p className={styles.title}> Barcode utility Tool</p>
        <h1 className={styles.subtitle}>Barcode Generator</h1>
      </div>

      <div className={styles.inputRow}>
        <input
          className={styles.textInput}
          type="text"
          placeholder="Type value to encode…"
          value={inputVal}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          maxLength={80}
          spellCheck={false}
          autoComplete="off"
        />
        {/* hide dropdown when parent locks the type via defaultType */}
        {!defaultType && (
          <select
            className={styles.typeSelect}
            value={barcodeType}
            onChange={handleTypeChange}
          >
            {BARCODE_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        )}
      </div>

      <p className={styles.hint}>
        Supports printable ASCII · press Enter or click Generate
      </p>

      <button
        className={styles.generateBtn}
        onClick={handleGenerate}
        disabled={!inputVal.trim()}
      >
        Generate Barcode
      </button>

      <div className={styles.outputArea}>
        <canvas
          ref={canvasRef}
          className={styles.barcodeCanvas}
          style={{ display: generated ? 'block' : 'none' }}
        />

        {generated && (
          <>
            <p className={styles.barcodeLabel}>{inputVal.trim()}</p>
            {!hideActions && (
              <div className={styles.actionRow}>
                <button className={styles.downloadBtn} onClick={handleDownload}>
                  ↓ Download PNG
                </button>
                <button className={styles.copyBtn} onClick={handleCopy}>
                  ⎘ Copy Image
                </button>
              </div>
            )}
          </>
        )}

        {!generated && !error && (
          <div className={styles.emptyState}>
            <span className={styles.emptyIcon}>▦</span>
            <p className={styles.emptyText}>barcode will appear here</p>
          </div>
        )}

        {error && <p className={styles.errorText}>⚠ {error}</p>}
      </div>

      {showToast && <div className={styles.toast}>COPIED TO CLIPBOARD</div>}
    </>
  );

  // bare=true — no dark wrapper, no card — parent controls the layout
  if (bare) return <div>{inner}</div>;

  return (
    <div className={styles.wrapper}>
      <div className={styles.card}>{inner}</div>
    </div>
  );
}

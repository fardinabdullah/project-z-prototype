import { useMemo } from 'react';
import { formatNumber, t } from '../../i18n';
import { fonts } from '../../ui/theme';
import {
  MATRIX,
  REPORT_ADDRESS,
  TEXT_ADDRESS,
  TOTAL_MS,
  binary,
  hex,
  textBytes,
  unicodeName,
  type KeyInfo,
  type StageId,
} from './keystroke';

interface DetailProps {
  stage: StageId;
  keyInfo: KeyInfo;
  /** All text typed so far, including this key. */
  text: string;
}

/** How a key is shown on screen: a space would be invisible. */
export const keyLabel = (char: string) => (char === ' ' ? '␣' : char);

export function StageText({ stage, keyInfo }: Omit<DetailProps, 'text'>) {
  const glyph = useGlyph(keyInfo.char);
  const values = {
    row: formatNumber(keyInfo.row, 0),
    col: formatNumber(keyInfo.col, 0),
    dec: formatNumber(keyInfo.usage, 0),
    hex: `0x${hex(keyInfo.usage)}`,
    bin: binary(keyInfo.usage),
    char: keyLabel(keyInfo.char),
    unicode: unicodeName(keyInfo.codePoint),
    lit: formatNumber(glyph.lit, 0),
    total: formatNumber(glyph.cells.length, 0),
    ms: formatNumber(TOTAL_MS, 0),
  };
  return <p>{t(`computer.stage.${stage}.body`, values)}</p>;
}

/** A small picture of what the data looks like in this step. */
export function StageVisual({ stage, keyInfo, text }: DetailProps) {
  switch (stage) {
    case 'press':
      return <Bounce />;
    case 'scan':
      return <Matrix keyInfo={keyInfo} />;
    case 'code':
      return (
        <>
          <Report keyInfo={keyInfo} />
          {keyInfo.shift && <p className="note">{t('computer.stage.code.shift')}</p>}
        </>
      );
    case 'usb':
      return (
        <>
          <Wire byte={keyInfo.usage} />
          <p className="note">{t('computer.stage.usb.note')}</p>
        </>
      );
    case 'dma':
      return <Memory start={REPORT_ADDRESS} bytes={keyInfo.report} fresh={keyInfo.report.length} />;
    case 'interrupt':
      return <CpuTimeline />;
    case 'os':
      return <Lookup keyInfo={keyInfo} />;
    case 'app': {
      const bytes = textBytes(text);
      const shown = bytes.slice(-8);
      return (
        <Memory
          start={TEXT_ADDRESS + bytes.length - shown.length}
          bytes={shown}
          fresh={keyInfo.utf8.length}
          chars
        />
      );
    }
    case 'render':
      return <Pixels char={keyInfo.char} />;
    case 'display':
      return <Scanout />;
    case 'screen':
      return <Subpixels />;
  }
}

/** Voltage on the key's wire: high, a few bounces, then steady low. */
function Bounce() {
  const points = [
    [0, 10], [60, 10], [62, 50], [70, 50], [72, 10], [78, 10], [80, 50], [92, 50], [94, 18],
    [98, 18], [100, 50], [280, 50],
  ];
  return (
    <svg className="visual" viewBox="0 0 280 70" aria-hidden="true">
      <rect x={58} y={2} width={46} height={62} className="zone" />
      <polyline points={points.map((p) => p.join(',')).join(' ')} className="trace" />
      <text x={2} y={64} className="tiny">0 V</text>
      <text x={2} y={22} className="tiny">5 V</text>
      <text x={110} y={34} className="tiny">≈ 5 ms</text>
    </svg>
  );
}

function Matrix({ keyInfo }: { keyInfo: KeyInfo }) {
  const lower = keyInfo.char.toLowerCase();
  return (
    <div className="matrix" aria-hidden="true">
      {MATRIX.map((row, r) => (
        <div key={row} className={r + 1 === keyInfo.row ? 'matrix-row on' : 'matrix-row'}>
          {[...row].map((char, c) => (
            <span
              key={char}
              className={char === lower ? 'hit' : c + 1 === keyInfo.col ? 'column' : undefined}
            >
              {char === ' ' ? t('computer.space') : char}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

function Report({ keyInfo }: { keyInfo: KeyInfo }) {
  return (
    <ol className="bytes" aria-hidden="true">
      {keyInfo.report.map((byte, i) => (
        <li key={i} className={i === 2 || (i === 0 && byte) ? 'on' : undefined}>
          <b>{hex(byte)}</b>
          <small>{binary(byte)}</small>
        </li>
      ))}
    </ol>
  );
}

/** The key byte as two mirrored voltages, most significant bit first. */
function Wire({ byte }: { byte: number }) {
  const bits = [...binary(byte)].map(Number);
  const step = 30;
  const wave = (high: (bit: number) => boolean, top: number) =>
    bits
      .flatMap((bit, i) => {
        const y = high(bit) ? top : top + 22;
        return [`${20 + i * step},${y}`, `${20 + (i + 1) * step},${y}`];
      })
      .join(' ');
  return (
    <svg className="visual" viewBox="0 0 270 92" aria-hidden="true">
      <text x={0} y={22} className="tiny">D+</text>
      <text x={0} y={70} className="tiny">D−</text>
      <polyline points={wave((b) => b === 1, 8)} className="trace" />
      <polyline points={wave((b) => b === 0, 56)} className="trace other" />
      {bits.map((bit, i) => (
        <text key={i} x={35 + i * step} y={52} className="bit">
          {bit}
        </text>
      ))}
    </svg>
  );
}

function Memory({ start, bytes, fresh, chars }: { start: number; bytes: number[]; fresh: number; chars?: boolean }) {
  return (
    <>
      <table className="memory">
        <tbody>
          {bytes.map((byte, i) => (
            <tr key={i} className={i >= bytes.length - fresh ? 'on' : undefined}>
              <th scope="row">0x{hex(start + i, 8)}</th>
              <td>{binary(byte)}</td>
              <td>{hex(byte)}</td>
              {chars && <td>{byte < 0x80 ? keyLabel(String.fromCharCode(byte)) : '·'}</td>}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted">{t('computer.example')}</p>
    </>
  );
}

function CpuTimeline() {
  return (
    <div className="cpu-line" aria-hidden="true">
      <span>{t('computer.cpu.before')}</span>
      <span className="irq">⚡ {t('computer.cpu.irq')}</span>
      <span className="on">{t('computer.cpu.driver')}</span>
      <span>{t('computer.cpu.after')}</span>
    </div>
  );
}

function Lookup({ keyInfo }: { keyInfo: KeyInfo }) {
  return (
    <>
      <dl className="lookup">
        <dt>{t('computer.os.key')}</dt>
        <dd>0x{hex(keyInfo.usage)}</dd>
        <dt>{t('computer.os.shift')}</dt>
        <dd>{t(keyInfo.shift ? 'computer.yes' : 'computer.no')}</dd>
        <dt>{t('computer.os.char')}</dt>
        <dd className="big">{keyLabel(keyInfo.char)}</dd>
        <dt>{t('computer.os.unicode')}</dt>
        <dd>{unicodeName(keyInfo.codePoint)}</dd>
        <dt>{t('computer.os.binary')}</dt>
        <dd>{keyInfo.utf8.map(binary).join(' ')}</dd>
      </dl>
      <p className="note">{t('computer.stage.os.bangla')}</p>
    </>
  );
}

function Pixels({ char }: { char: string }) {
  const glyph = useGlyph(char);
  return (
    <div className="pixels" style={{ gridTemplateColumns: `repeat(${GLYPH_W}, 1fr)` }} aria-hidden="true">
      {glyph.cells.map((on, i) => (
        <span key={i} className={on ? 'on' : undefined} />
      ))}
    </div>
  );
}

/** A screen being sent row by row; the bright band is the row on its way. */
function Scanout() {
  return (
    <div className="scanout" aria-hidden="true">
      <span className="band" />
    </div>
  );
}

function Subpixels() {
  return (
    <div className="subpixels" aria-hidden="true">
      <span className="r" />
      <span className="g" />
      <span className="b" />
    </div>
  );
}

const GLYPH_W = 10;
const GLYPH_H = 14;

/** Rasterise the letter the way a font renderer would, at a size where each pixel is visible. */
function useGlyph(char: string) {
  return useMemo(() => {
    const cells = new Array<boolean>(GLYPH_W * GLYPH_H).fill(false);
    const canvas = typeof document === 'undefined' ? null : document.createElement('canvas');
    const ctx = canvas?.getContext('2d', { willReadFrequently: true });
    if (canvas && ctx) {
      canvas.width = GLYPH_W;
      canvas.height = GLYPH_H;
      ctx.font = `500 13px ${fonts.mono}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = '#fff';
      ctx.fillText(char, GLYPH_W / 2, 11);
      const data = ctx.getImageData(0, 0, GLYPH_W, GLYPH_H).data;
      for (let i = 0; i < cells.length; i++) cells[i] = data[i * 4 + 3]! > 110;
    }
    return { cells, lit: cells.filter(Boolean).length };
  }, [char]);
}

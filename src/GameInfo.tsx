import { useState } from 'react';
import { ArrowRight, Trash2, Play, Map } from 'lucide-react';
import { LEVEL_CONFIGS } from './utils/onetAlgorithm';
import { GameDialog } from './ui/GameChrome';

const paths = [
  { title: 'Nối thẳng', turns: '0 góc rẽ', end: [150, 24], line: 'M 42 36 H 150' },
  { title: 'Nối chữ L', turns: '1 góc rẽ', end: [150, 44], line: 'M 42 24 H 162 V 44', start: [18, 12] },
  { title: 'Nối vòng', turns: '2 góc rẽ', end: [150, 28], line: 'M 30 28 V 12 H 162 V 28', start: [18, 28] },
];

function PathExample({ index }: { index: number }) {
  const path = paths[index];
  const start = path.start ?? [18, 24];
  return <svg viewBox="0 0 190 72" aria-hidden="true" className="guide-path">
    {index === 2 && <rect x="82" y="31" width="24" height="24" rx="5" fill="#334155" />}
    <path d={path.line} fill="none" stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    {[start, path.end].map(([x, y], i) => <g key={i}>
      <rect x={x} y={y} width="24" height="24" rx="5" fill="#fcd34d" />
      <circle cx={x + 12} cy={y + 12} r="5" fill="#e45757" />
    </g>)}
  </svg>;
}

export function GuidePanel({ onLevels }: { onLevels: () => void }) {
  return <section className="info-panel guide-panel">
    <p className="info-intro">Chọn hai Pokémon giống nhau và nối qua các ô trống, tối đa 2 góc rẽ. Có thể nối vòng ngoài bàn.</p>
    <div className="guide-paths">{paths.map((path, index) => <div className="guide-example" key={path.title}>
      <PathExample index={index} /><strong>{path.title}</strong><small>{path.turns}</small>
    </div>)}</div>
    <div className="guide-tips">
      <p><strong>Chơi nhanh</strong><span>Ghép liên tiếp để tăng điểm Combo. Mỗi cặp cũng cộng thêm thời gian.</span></p>
      <p><strong>Bàn cờ</strong><span>Luật dịch chuyển thay đổi theo màn. Dùng Gợi ý hoặc Đảo bài khi cần.</span></p>
    </div>
    <button type="button" className="gc-primary" onClick={onLevels}>Xem màn chơi và quy luật <ArrowRight size={16} /></button>
  </section>;
}

export function LevelPicker({ currentLevel, onClose, onStart }: {
  currentLevel: number; onClose: () => void; onStart: (level: number) => void;
}) {
  const [selected, setSelected] = useState(((currentLevel - 1) % LEVEL_CONFIGS.length) + 1);
  const level = LEVEL_CONFIGS[selected - 1];
  return <GameDialog title="Màn chơi" icon={<Map size={19} />} onClose={onClose}>
      <div className="gc-level-grid">{LEVEL_CONFIGS.map((item) => <button type="button" key={item.level}
        aria-pressed={selected === item.level} onClick={() => setSelected(item.level)}>M{item.level}</button>)}</div>
      <div className="gc-level-description"><span>{level.directionLabel}</span><h3>{level.title}</h3><p>{level.ruleSummary}</p></div>
      <button type="button" className="gc-primary" onClick={() => onStart(selected)}><Play size={15} /> Chơi màn {selected}</button>
  </GameDialog>;
}

export interface DisplayRecord {
  id: string;
  score: number;
  levelReached: number;
  difficultyLabel: string;
  maxCombo: number;
  date: string;
  victory: boolean;
}

export function RecordsPanel({ records, onClear, onBack }: {
  records: DisplayRecord[]; onClear: () => void; onBack: () => void;
}) {
  const [confirmClear, setConfirmClear] = useState(false);
  const best = Math.max(0, ...records.map((record) => record.score));
  return <section className="info-panel records-panel">
    <p className="gc-dialog-note">Thành tích cá nhân lưu trên thiết bị.</p>
    <div className="gc-stat-highlight"><span>Điểm cao nhất</span><strong>{best.toLocaleString('vi-VN')}</strong></div>
    {records.length ? <>
      <ol className="gc-record-list">{records.map((record, index) => <li key={record.id}>
        <span className="gc-record-rank">#{index + 1}</span>
        <div><strong>{record.score.toLocaleString('vi-VN')} điểm</strong>
          <small>Màn {String(record.levelReached).padStart(2, '0')} · {record.difficultyLabel} · Combo ×{record.maxCombo}</small></div>
        <time>{record.date}</time>
      </li>)}</ol>
      {confirmClear ? <div className="records-confirm"><span>Xóa toàn bộ kỷ lục trên máy?</span>
        <button type="button" onClick={() => setConfirmClear(false)}>Hủy</button>
        <button type="button" onClick={() => { onClear(); setConfirmClear(false); }}>Xóa</button></div>
        : <button type="button" className="info-secondary" onClick={() => setConfirmClear(true)}><Trash2 size={14} /> Xóa lịch sử</button>}
    </> : <p className="records-empty">Chưa có lượt chơi được ghi nhận. Kết thúc một ván để lưu thành tích.</p>}
    <button type="button" className="gc-primary" onClick={onBack}>Về bàn đấu <ArrowRight size={16} /></button>
  </section>;
}

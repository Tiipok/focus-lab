interface Props {
  current: number;
  total: number;
}

export function ProgressBar({ current, total }: Props) {
  const pct = total > 0 ? (current / total) * 100 : 0;
  return (
    <div style={{
      width: '100%',
      maxWidth: 600,
      height: 6,
      background: 'var(--bg-secondary)',
      borderRadius: 3,
      overflow: 'hidden',
    }}>
      <div style={{
        height: '100%',
        width: `${pct}%`,
        background: 'var(--accent)',
        borderRadius: 3,
        transition: 'width 0.3s ease',
      }} />
    </div>
  );
}

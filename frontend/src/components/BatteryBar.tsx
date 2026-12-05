interface BatteryBarProps {
  pct: number;
}

export function BatteryBar({ pct }: BatteryBarProps) {
  const clamped = Math.min(100, Math.max(0, pct));
  return (
    <div className="battery-bar">
      <div className="battery-bar__track">
        <div className="battery-bar__fill" style={{ width: `${clamped}%` }} />
      </div>
      <span className="battery-bar__pct">{clamped}%</span>
    </div>
  );
}

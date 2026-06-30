'use client';

interface ProgressBarProps {
  value: number; // 0-100
  label?: string;
  color?: 'default' | 'warning' | 'danger';
}

export function ProgressBar({ value, label, color = 'default' }: ProgressBarProps) {
  const colorClasses = {
    default: 'bg-primary',
    warning: 'bg-yellow-500',
    danger: 'bg-red-500',
  };

  const getColor = () => {
    if (value >= 80) return 'danger';
    if (value >= 60) return 'warning';
    return 'default';
  };

  const activeColor = colorClasses[color] || colorClasses[getColor()];

  return (
    <div className="w-full">
      {label && <p className="text-xs text-muted-foreground mb-2 font-medium">{label}</p>}
      <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-300 ${activeColor}`}
          style={{ width: `${Math.min(value, 100)}%` }}
        />
      </div>
      <p className="text-xs text-muted-foreground mt-1">{value.toFixed(1)}%</p>
    </div>
  );
}

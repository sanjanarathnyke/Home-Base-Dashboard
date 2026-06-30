'use client';

import { ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

interface MetricCardProps {
  title: string;
  icon: ReactNode;
  value: string | number;
  subValue?: string;
  isLoading?: boolean;
  className?: string;
}

export function MetricCard({ title, icon, value, subValue, isLoading, className = '' }: MetricCardProps) {
  return (
    <div className={`bg-card border border-border rounded-xl p-6 transition-all hover:border-border/80 ${className}`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-muted-foreground text-sm font-medium mb-3">{title}</p>
          {isLoading ? (
            <div className="flex items-center gap-2">
              <Loader2 className="w-5 h-5 text-primary animate-spin" />
            </div>
          ) : (
            <>
              <p className="text-3xl font-bold text-foreground mb-1">{value}</p>
              {subValue && <p className="text-xs text-muted-foreground">{subValue}</p>}
            </>
          )}
        </div>
        <div className="text-primary opacity-80">{icon}</div>
      </div>
    </div>
  );
}

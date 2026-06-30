'use client';

import { CheckCircle2, AlertCircle, HelpCircle } from 'lucide-react';

type StatusType = 'running' | 'stopped' | 'unknown';

interface StatusBadgeProps {
  status: StatusType;
  label?: string;
}

export function StatusBadge({ status, label }: StatusBadgeProps) {
  const getStatusConfig = () => {
    switch (status) {
      case 'running':
        return {
          icon: CheckCircle2,
          color: 'text-green-400',
          bg: 'bg-green-400/10',
          text: 'Running',
        };
      case 'stopped':
        return {
          icon: AlertCircle,
          color: 'text-red-400',
          bg: 'bg-red-400/10',
          text: 'Stopped',
        };
      default:
        return {
          icon: HelpCircle,
          color: 'text-yellow-400',
          bg: 'bg-yellow-400/10',
          text: 'Unknown',
        };
    }
  };

  const config = getStatusConfig();
  const Icon = config.icon;

  return (
    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full ${config.bg}`}>
      <Icon className={`w-4 h-4 ${config.color}`} />
      <span className={`text-sm font-medium ${config.color}`}>{label || config.text}</span>
    </div>
  );
}

'use client';

import useSWR from 'swr';
import { apiClient, SystemStatus } from '@/lib/api';
import { MetricCard } from '@/components/metric-card';
import { ProgressBar } from '@/components/progress-bar';
import {
  Cpu,
  HardDrive,
  Zap,
  Clock,
  Activity,
  AlertCircle,
} from 'lucide-react';

const fetcher = async () => {
  return apiClient.getStatus();
};

export default function DashboardPage() {
  const { data, error, isLoading } = useSWR('/api/status', fetcher, {
    refreshInterval: 5000,
    dedupingInterval: 2000,
  });

  const status = data as SystemStatus | undefined;

  const formatUptime = (seconds: number) => {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    return `${days}d ${hours}h ${mins}m`;
  };

  const formatMemory = (used: number, total: number) => {
    const usedGB = (used / 1024 / 1024 / 1024).toFixed(1);
    const totalGB = (total / 1024 / 1024 / 1024).toFixed(1);
    return `${usedGB} / ${totalGB} GB`;
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Dashboard</h1>
        <p className="text-muted-foreground">Real-time system metrics and monitoring</p>
      </div>

      {error && (
        <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-destructive">Connection Error</p>
            <p className="text-sm text-muted-foreground mt-1">
              Unable to connect to server. Make sure the API is running at {process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="CPU Usage"
          icon={<Cpu className="w-6 h-6" />}
          value={status?.cpu.usage.toFixed(1) + '%' || '0%'}
          isLoading={isLoading}
        />
        <MetricCard
          title="Memory Usage"
          icon={<Activity className="w-6 h-6" />}
          value={status?.memory.usage.toFixed(1) + '%' || '0%'}
          subValue={status ? formatMemory(status.memory.used, status.memory.total) : 'N/A'}
          isLoading={isLoading}
        />
        <MetricCard
          title="Disk Usage"
          icon={<HardDrive className="w-6 h-6" />}
          value={status?.disk.usage.toFixed(1) + '%' || '0%'}
          isLoading={isLoading}
        />
        <MetricCard
          title="Uptime"
          icon={<Clock className="w-6 h-6" />}
          value={status ? formatUptime(status.uptime) : '0d 0h 0m'}
          isLoading={isLoading}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card border border-border rounded-xl p-6">
          <h2 className="text-lg font-bold text-foreground mb-6">System Resources</h2>
          <div className="space-y-6">
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm font-medium text-foreground">CPU Usage</label>
                <span className="text-sm text-primary font-semibold">
                  {isLoading ? '\u2014' : status?.cpu.usage.toFixed(1) + '%'}
                </span>
              </div>
              <ProgressBar
                value={status?.cpu.usage || 0}
                color={status?.cpu.usage || 0 > 80 ? 'danger' : 'default'}
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm font-medium text-foreground">Memory Usage</label>
                <span className="text-sm text-primary font-semibold">
                  {isLoading ? '\u2014' : status?.memory.usage.toFixed(1) + '%'}
                </span>
              </div>
              <ProgressBar
                value={status?.memory.usage || 0}
                color={status?.memory.usage || 0 > 80 ? 'danger' : 'default'}
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm font-medium text-foreground">Disk Usage</label>
                <span className="text-sm text-primary font-semibold">
                  {isLoading ? '\u2014' : status?.disk.usage.toFixed(1) + '%'}
                </span>
              </div>
              <ProgressBar
                value={status?.disk.usage || 0}
                color={status?.disk.usage || 0 > 80 ? 'danger' : 'default'}
              />
            </div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-6">
          <h2 className="text-lg font-bold text-foreground mb-6 flex items-center gap-2">
            <Zap className="w-5 h-5 text-primary" />
            Load Average
          </h2>
          <div className="space-y-4">
            {[
              { label: '1 Minute', value: status?.loadAverage.one },
              { label: '5 Minutes', value: status?.loadAverage.five },
              { label: '15 Minutes', value: status?.loadAverage.fifteen },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">{item.label}</span>
                <span className="font-mono text-lg font-semibold text-foreground">
                  {isLoading ? '\u2014' : item.value?.toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground mt-4">
        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
        Auto-refreshing every 5 seconds
      </div>
    </div>
  );
}

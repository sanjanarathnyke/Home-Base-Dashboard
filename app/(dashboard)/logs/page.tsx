'use client';

import useSWR from 'swr';
import { apiClient, LogEntry } from '@/lib/api';
import { AlertCircle, RefreshCw, Loader2 } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

const fetcher = async (url: string) => {
  const [, type] = url.split('?type=');
  return apiClient.getLogs(type || 'system', 100);
};

export default function LogsPage() {
  const [logType, setLogType] = useState('system');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const logsEndRef = useRef<HTMLDivElement>(null);

  const { data: logs, error, isLoading, mutate } = useSWR(
    `/api/logs?type=${logType}`,
    fetcher,
    {
      refreshInterval: autoRefresh ? 3000 : 0,
      dedupingInterval: 1000,
    }
  );

  useEffect(() => {
    if (logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Logs</h1>
        <p className="text-muted-foreground">View system and service logs</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between bg-card border border-border rounded-lg p-4">
        <div className="flex items-center gap-4 flex-1">
          <div>
            <label className="text-sm font-medium text-muted-foreground mb-2 block">Log Type</label>
            <select
              value={logType}
              onChange={(e) => setLogType(e.target.value)}
              className="bg-muted border border-input rounded px-3 py-2 text-foreground text-sm"
            >
              <option value="system">System Logs</option>
              <option value="nginx">Nginx Logs</option>
              <option value="ssh">SSH Logs</option>
              <option value="kernel">Kernel Logs</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
              className="w-4 h-4 rounded border-input"
            />
            <span className="text-sm text-muted-foreground">Auto-refresh</span>
          </label>

          <button
            onClick={() => mutate()}
            disabled={isLoading}
            className="flex items-center gap-2 bg-primary hover:bg-primary/90 disabled:opacity-50 text-primary-foreground px-3 py-2 rounded font-medium text-sm transition-all"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4" />
            )}
            {isLoading ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-destructive">Error Loading Logs</p>
            <p className="text-sm text-muted-foreground mt-1">
              Unable to fetch logs. Check your server connection.
            </p>
          </div>
        </div>
      )}

      <div className="bg-card border border-border rounded-lg overflow-hidden flex flex-col h-[600px]">
        <div className="bg-muted px-4 py-3 border-b border-border flex items-center justify-between">
          <p className="text-xs font-mono text-muted-foreground">
            {isLoading ? 'Loading...' : `${logs?.length || 0} entries`}
          </p>
          {autoRefresh && (
            <div className="flex items-center gap-2 text-xs text-green-400">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              Live
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto bg-black/30 p-4 font-mono text-sm">
          {isLoading && !logs ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <Loader2 className="w-8 h-8 text-primary animate-spin mx-auto mb-2" />
                <p className="text-muted-foreground">Loading logs...</p>
              </div>
            </div>
          ) : logs && logs.length > 0 ? (
            <div className="space-y-1">
              {logs.map((log: LogEntry, index: number) => (
                <div key={index} className="text-muted-foreground hover:bg-muted/50 px-2 py-1 rounded transition-colors">
                  <span className="text-green-400">{log.timestamp}</span>
                  {' '}
                  <span
                    className={
                      log.level === 'ERROR'
                        ? 'text-red-400'
                        : log.level === 'WARN'
                          ? 'text-yellow-400'
                          : 'text-blue-400'
                    }
                  >
                    [{log.level}]
                  </span>
                  {' '}
                  <span className="text-foreground">{log.message}</span>
                </div>
              ))}
              <div ref={logsEndRef} />
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              <p>No logs available</p>
            </div>
          )}
        </div>

        <div className="bg-muted px-4 py-3 border-t border-border text-xs text-muted-foreground">
          <p>Showing latest entries &bull; Scroll to view more</p>
        </div>
      </div>

      <div className="bg-muted/30 border border-border rounded-lg p-4 text-sm text-muted-foreground">
        <p>
          <strong>Tip:</strong> Enable auto-refresh to monitor logs in real-time. Select different log types to see
          service-specific entries.
        </p>
      </div>
    </div>
  );
}

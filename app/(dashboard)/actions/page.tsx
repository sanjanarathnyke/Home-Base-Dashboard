'use client';

import { useState } from 'react';
import { apiClient } from '@/lib/api';
import { useConnectionGuard } from '@/lib/use-connection-guard';
import { ConnectionError } from '@/components/connection-error';
import { AlertCircle, Loader2, CheckCircle2, Zap, Download, RotateCcw } from 'lucide-react';

interface ActionItem {
  id: string;
  label: string;
  icon: typeof Zap;
  description: string;
  danger?: boolean;
}

const actions: ActionItem[] = [
  {
    id: 'install_nginx',
    label: 'Install Nginx',
    icon: Download,
    description: 'Install Nginx web server',
  },
  {
    id: 'restart_nginx',
    label: 'Restart Nginx',
    icon: RotateCcw,
    description: 'Restart the Nginx service',
  },
  {
    id: 'restart_ssh',
    label: 'Restart SSH',
    icon: RotateCcw,
    description: 'Restart the SSH service',
  },
  {
    id: 'view_logs',
    label: 'View System Logs',
    icon: AlertCircle,
    description: 'Display recent system logs',
  },
];

export default function ActionsPage() {
  const { isServerDown, retry } = useConnectionGuard(5000);

  const [executingAction, setExecutingAction] = useState<string | null>(null);
  const [result, setResult] = useState<{ action: string; success: boolean; message: string } | null>(null);

  const handleAction = async (actionId: string) => {
    setExecutingAction(actionId);
    setResult(null);

    try {
      const response = await apiClient.executeAction(actionId);
      setResult({
        action: actionId,
        success: response.success,
        message: response.message,
      });

      if (response.success) {
        setTimeout(() => setResult(null), 4000);
      }
    } catch (error) {
      setResult({
        action: actionId,
        success: false,
        message: error instanceof Error ? error.message : 'Unknown error occurred',
      });
    } finally {
      setExecutingAction(null);
    }
  };

  if (isServerDown) {
    return (
      <ConnectionError
        title="Connection Disrupted"
        message="Please check your network connection or try again later."
        onRetry={retry}
      />
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Actions</h1>
        <p className="text-muted-foreground">Execute safe server control actions</p>
      </div>

      <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold text-yellow-400">Use With Caution</p>
          <p className="text-sm text-muted-foreground mt-1">
            These actions will execute on your server. Ensure you understand the implications before proceeding.
          </p>
        </div>
      </div>

      {result && (
        <div
          className={`rounded-lg p-4 flex items-start gap-3 border ${
            result.success
              ? 'bg-green-500/10 border-green-500/30'
              : 'bg-destructive/10 border-destructive/30'
          }`}
        >
          {result.success ? (
            <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
          )}
          <div>
            <p className={`font-semibold ${result.success ? 'text-green-400' : 'text-destructive'}`}>
              {result.success ? 'Success' : 'Error'}
            </p>
            <p className="text-sm text-muted-foreground mt-1">{result.message}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {actions.map((action) => {
          const Icon = action.icon;
          const isExecuting = executingAction === action.id;

          return (
            <div key={action.id} className="bg-card border border-border rounded-lg p-6 hover:border-border/80 transition-colors">
              <div className="flex items-start gap-4 mb-4">
                <div className="bg-primary/10 p-3 rounded-lg">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-foreground">{action.label}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{action.description}</p>
                </div>
              </div>

              <button
                onClick={() => handleAction(action.id)}
                disabled={executingAction !== null}
                className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium transition-all ${
                  action.danger
                    ? 'bg-destructive hover:bg-destructive/90 disabled:opacity-50 text-destructive-foreground'
                    : 'bg-primary hover:bg-primary/90 disabled:opacity-50 text-primary-foreground'
                } disabled:cursor-not-allowed`}
              >
                {isExecuting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Executing...
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4" />
                    Execute Action
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>

      <div className="bg-muted/30 border border-border rounded-lg p-6">
        <h3 className="font-semibold text-foreground mb-3">Available Actions</h3>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li>&bull; <strong>Install Nginx</strong> - Sets up Nginx web server</li>
          <li>&bull; <strong>Restart Nginx</strong> - Gracefully restarts the web server</li>
          <li>&bull; <strong>Restart SSH</strong> - Restarts SSH service for remote access</li>
          <li>&bull; <strong>View Logs</strong> - Retrieves recent system logs</li>
        </ul>
      </div>
    </div>
  );
}

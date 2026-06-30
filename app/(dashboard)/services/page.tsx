'use client';

import useSWR from 'swr';
import { apiClient, Service } from '@/lib/api';
import { StatusBadge } from '@/components/status-badge';
import { AlertCircle, RotateCw, Loader2 } from 'lucide-react';
import { useState } from 'react';

const fetcher = async () => {
  return apiClient.getServices();
};

export default function ServicesPage() {
  const { data: services, error, isLoading, mutate } = useSWR('/api/services', fetcher, {
    refreshInterval: 5000,
  });

  const [restartingService, setRestartingService] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleRestart = async (serviceName: string) => {
    setRestartingService(serviceName);
    try {
      const result = await apiClient.restartService(serviceName);
      if (result.success) {
        setSuccessMessage(`${serviceName} restarted successfully`);
        setTimeout(() => setSuccessMessage(null), 3000);
        mutate();
      }
    } catch (err) {
      console.error('Failed to restart service:', err);
    } finally {
      setRestartingService(null);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Services</h1>
        <p className="text-muted-foreground">Manage and monitor server services</p>
      </div>

      {successMessage && (
        <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4 flex items-start gap-3">
          <div className="w-2 h-2 rounded-full bg-green-500 mt-1.5 flex-shrink-0" />
          <p className="text-sm text-green-400">{successMessage}</p>
        </div>
      )}

      {error && (
        <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-destructive">Error Loading Services</p>
            <p className="text-sm text-muted-foreground mt-1">
              Unable to load services. Check your server connection.
            </p>
          </div>
        </div>
      )}

      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <Loader2 className="w-8 h-8 text-primary animate-spin mx-auto mb-3" />
            <p className="text-muted-foreground">Loading services...</p>
          </div>
        </div>
      )}

      {!isLoading && services && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {services.map((service: Service) => (
            <div key={service.name} className="bg-card border border-border rounded-lg p-6 hover:border-border/80 transition-colors">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-foreground mb-1">{service.name}</h3>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={service.status} />
                    {service.enabled && (
                      <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded font-medium">
                        Auto-start
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {service.pid && (
                <p className="text-xs text-muted-foreground mb-4">PID: {service.pid}</p>
              )}

              <button
                onClick={() => handleRestart(service.name)}
                disabled={restartingService === service.name}
                className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed text-primary-foreground px-4 py-2 rounded-lg font-medium transition-all"
              >
                {restartingService === service.name ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Restarting...
                  </>
                ) : (
                  <>
                    <RotateCw className="w-4 h-4" />
                    Restart Service
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      )}

      {!isLoading && (!services || services.length === 0) && (
        <div className="bg-card border border-border rounded-lg p-12 text-center">
          <p className="text-muted-foreground">No services found</p>
        </div>
      )}
    </div>
  );
}

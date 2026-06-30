// API client for server monitoring dashboard
// Update this with your actual server API endpoint

const getApiBaseUrl = () => {
  if (typeof window !== 'undefined') {
    return `${window.location.protocol}//${window.location.hostname}:5001`;
  }
  return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';
};

export interface SystemStatus {
  cpu: {
    usage: number;
  };
  memory: {
    usage: number;
    total: number;
    used: number;
  };
  disk: {
    usage: number;
  };
  uptime: number;
  loadAverage: {
    one: number;
    five: number;
    fifteen: number;
  };
}

export interface Service {
  name: string;
  status: 'running' | 'stopped' | 'unknown';
  enabled: boolean;
  pid?: number;
}

export interface LogEntry {
  timestamp: string;
  level: string;
  message: string;
}

class APIClient {
  private baseUrl: string;

  constructor(baseUrl: string = getApiBaseUrl()) {
    this.baseUrl = baseUrl;
  }

  async getStatus(): Promise<SystemStatus> {
    try {
      const response = await fetch(`${this.baseUrl}/api/status`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) throw new Error('Failed to fetch status');
      return response.json();
    } catch (error) {
      throw new Error(`API Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getServices(): Promise<Service[]> {
    try {
      const response = await fetch(`${this.baseUrl}/api/services`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) throw new Error('Failed to fetch services');
      return response.json();
    } catch (error) {
      throw new Error(`API Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async restartService(serviceName: string): Promise<{ success: boolean; message: string }> {
    try {
      const response = await fetch(`${this.baseUrl}/api/service/restart`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ service: serviceName }),
      });

      if (!response.ok) throw new Error('Failed to restart service');
      return response.json();
    } catch (error) {
      throw new Error(`API Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async executeAction(action: string): Promise<{ success: boolean; message: string }> {
    try {
      const response = await fetch(`${this.baseUrl}/api/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });

      if (!response.ok) throw new Error('Failed to execute action');
      return response.json();
    } catch (error) {
      throw new Error(`API Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getLogs(type: string = 'system', lines: number = 100): Promise<LogEntry[]> {
    try {
      const response = await fetch(`${this.baseUrl}/api/logs?type=${type}&lines=${lines}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) throw new Error('Failed to fetch logs');
      return response.json();
    } catch (error) {
      throw new Error(`API Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}

export const apiClient = new APIClient();

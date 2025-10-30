import React from 'react';

// Auto-save ve version control sistemi
export interface AutoSaveConfig {
  interval: number; // ms
  enabled: boolean;
  maxVersions: number;
  debounceTime: number;
}

export interface WorksheetVersion {
  id: string;
  worksheetId: string;
  version: number;
  data: any;
  timestamp: Date;
  userId: string;
  changes: string[];
  size: number;
}

export class AutoSaveManager {
  private config: AutoSaveConfig;
  private saveTimer: NodeJS.Timeout | null = null;
  private pendingChanges: Set<string> = new Set();
  private lastSaved: Date = new Date();
  
  constructor(config: AutoSaveConfig = {
    interval: 30000, // 30 saniye
    enabled: true,
    maxVersions: 50,
    debounceTime: 2000 // 2 saniye
  }) {
    this.config = config;
  }

  // Değişiklikleri kaydet
  recordChange(cellAddress: string, changeType: 'value' | 'formula' | 'format') {
    if (!this.config.enabled) return;
    
    this.pendingChanges.add(`${cellAddress}:${changeType}`);
    this.scheduleAutoSave();
  }

  // Auto-save zamanlayıcısı
  private scheduleAutoSave() {
    if (this.saveTimer) {
      clearTimeout(this.saveTimer);
    }

    this.saveTimer = setTimeout(() => {
      this.performAutoSave();
    }, this.config.debounceTime);
  }

  // Gerçek auto-save işlemi
  private async performAutoSave() {
    if (this.pendingChanges.size === 0) return;

    try {
      const changes = Array.from(this.pendingChanges);
      const now = new Date();
      
      // API call to save
      const response = await fetch('/api/worksheets/auto-save', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          changes,
          timestamp: now.toISOString(),
          lastSaved: this.lastSaved.toISOString()
        })
      });

      if (response.ok) {
        this.pendingChanges.clear();
        this.lastSaved = now;
        this.notifyAutoSaved();
      }
    } catch (error) {
      console.error('Auto-save failed:', error);
    }
  }

  // Kullanıcıya bildirim
  private notifyAutoSaved() {
    // Toast notification veya status bar update
    const event = new CustomEvent('worksheet:autosaved', {
      detail: { timestamp: this.lastSaved }
    });
    window.dispatchEvent(event);
  }

  // Manual save
  async forceSave(worksheetId: string, data: any) {
    try {
      const response = await fetch(`/api/worksheets/${worksheetId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...data,
          lastSaved: new Date().toISOString()
        })
      });

      if (response.ok) {
        this.pendingChanges.clear();
        this.lastSaved = new Date();
        return await response.json();
      }
      throw new Error('Save failed');
    } catch (error) {
      console.error('Manual save failed:', error);
      throw error;
    }
  }

  // Version oluştur
  async createVersion(worksheetId: string, description?: string) {
    try {
      const response = await fetch(`/api/worksheets/${worksheetId}/versions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          description,
          timestamp: new Date().toISOString()
        })
      });

      if (response.ok) {
        return await response.json();
      }
      throw new Error('Version creation failed');
    } catch (error) {
      console.error('Version creation failed:', error);
      throw error;
    }
  }

  // Version listesi al
  async getVersions(worksheetId: string): Promise<WorksheetVersion[]> {
    try {
      const response = await fetch(`/api/worksheets/${worksheetId}/versions`);
      if (response.ok) {
        const data = await response.json();
        return data.data;
      }
      return [];
    } catch (error) {
      console.error('Failed to fetch versions:', error);
      return [];
    }
  }

  // Version geri yükle
  async restoreVersion(worksheetId: string, versionId: string) {
    try {
      const response = await fetch(`/api/worksheets/${worksheetId}/versions/${versionId}/restore`, {
        method: 'POST'
      });

      if (response.ok) {
        return await response.json();
      }
      throw new Error('Version restore failed');
    } catch (error) {
      console.error('Version restore failed:', error);
      throw error;
    }
  }

  // Auto-save durumunu kontrol et
  getStatus() {
    return {
      enabled: this.config.enabled,
      pendingChanges: this.pendingChanges.size,
      lastSaved: this.lastSaved,
      hasUnsavedChanges: this.pendingChanges.size > 0
    };
  }

  // Config güncelle
  updateConfig(newConfig: Partial<AutoSaveConfig>) {
    this.config = { ...this.config, ...newConfig };
  }

  // Cleanup
  destroy() {
    if (this.saveTimer) {
      clearTimeout(this.saveTimer);
    }
    this.pendingChanges.clear();
  }
}

// Singleton instance
export const autoSaveManager = new AutoSaveManager();

// React hook for auto-save
export function useAutoSave(worksheetId: string) {
  const [status, setStatus] = React.useState(autoSaveManager.getStatus());
  
  React.useEffect(() => {
    const updateStatus = () => setStatus(autoSaveManager.getStatus());
    
    // Listen for auto-save events
    window.addEventListener('worksheet:autosaved', updateStatus);
    
    const interval = setInterval(updateStatus, 1000);
    
    return () => {
      window.removeEventListener('worksheet:autosaved', updateStatus);
      clearInterval(interval);
    };
  }, []);

  return {
    ...status,
    forceSave: (data: any) => autoSaveManager.forceSave(worksheetId, data),
    createVersion: (description?: string) => autoSaveManager.createVersion(worksheetId, description),
    getVersions: () => autoSaveManager.getVersions(worksheetId),
    restoreVersion: (versionId: string) => autoSaveManager.restoreVersion(worksheetId, versionId),
    recordChange: (cellAddress: string, changeType: 'value' | 'formula' | 'format') => 
      autoSaveManager.recordChange(cellAddress, changeType)
  };
}

// Utility functions
export const formatFileSize = (bytes: number): string => {
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  if (bytes === 0) return '0 Bytes';
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
};

export const formatTimestamp = (date: Date): string => {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  
  if (diffMins < 1) return 'Şimdi';
  if (diffMins < 60) return `${diffMins} dakika önce`;
  if (diffMins < 1440) return `${Math.floor(diffMins / 60)} saat önce`;
  return date.toLocaleDateString('tr-TR');
};
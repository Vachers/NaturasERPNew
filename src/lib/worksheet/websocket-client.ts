// WebSocket client for real-time worksheet collaboration

export interface WebSocketMessage {
  type: 'cell_update' | 'cursor_move' | 'user_join' | 'user_leave' | 'worksheet_lock' | 'worksheet_unlock' | 'formula_update' | 'sheet_add' | 'sheet_delete' | 'sheet_rename';
  worksheetId: string;
  userId: string;
  userName: string;
  timestamp: string;
  data: any;
}

export interface CellUpdateMessage {
  sheetId: string;
  cellAddress: string;
  row: number;
  column: number;
  value: any;
  formula?: string;
  dataType: string;
}

export interface CursorMoveMessage {
  sheetId: string;
  cellAddress: string;
  row: number;
  column: number;
  color: string;
}

export interface UserInfo {
  id: string;
  name: string;
  color: string;
  cursor?: {
    sheetId: string;
    row: number;
    column: number;
  };
  isActive: boolean;
  lastSeen: Date;
}

export class WorksheetWebSocketClient {
  private ws: WebSocket | null = null;
  private worksheetId: string;
  private userId: string;
  private userName: string;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private isConnected = false;
  private messageQueue: WebSocketMessage[] = [];
  private eventListeners: { [key: string]: ((...args: any[]) => void)[] } = {};

  constructor(worksheetId: string, userId: string, userName: string) {
    this.worksheetId = worksheetId;
    this.userId = userId;
    this.userName = userName;
  }

  // Connect to WebSocket
  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const wsUrl = `${protocol}//${window.location.host}/api/worksheets/${this.worksheetId}/ws?userId=${this.userId}&userName=${encodeURIComponent(this.userName)}`;
        
        this.ws = new WebSocket(wsUrl);

        this.ws.onopen = () => {
          console.log('Worksheet WebSocket connected');
          this.isConnected = true;
          this.reconnectAttempts = 0;
          
          // Send queued messages
          this.flushMessageQueue();
          
          // Send join message
          this.sendMessage({
            type: 'user_join',
            worksheetId: this.worksheetId,
            userId: this.userId,
            userName: this.userName,
            timestamp: new Date().toISOString(),
            data: { joinedAt: new Date().toISOString() }
          });

          this.emit('connected');
          resolve();
        };

        this.ws.onmessage = (event) => {
          try {
            const message: WebSocketMessage = JSON.parse(event.data);
            this.handleMessage(message);
          } catch (error) {
            console.error('Failed to parse WebSocket message:', error);
          }
        };

        this.ws.onclose = (event) => {
          console.log('Worksheet WebSocket disconnected:', event.code, event.reason);
          this.isConnected = false;
          this.emit('disconnected', { code: event.code, reason: event.reason });
          
          // Auto-reconnect
          if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnect();
          }
        };

        this.ws.onerror = (error) => {
          console.error('Worksheet WebSocket error:', error);
          this.emit('error', error);
          reject(error);
        };

      } catch (error) {
        reject(error);
      }
    });
  }

  // Reconnect with exponential backoff
  private reconnect() {
    this.reconnectAttempts++;
    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
    
    console.log(`Attempting to reconnect in ${delay}ms (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
    
    setTimeout(() => {
      this.connect().catch(error => {
        console.error('Reconnection failed:', error);
      });
    }, delay);
  }

  // Send message
  sendMessage(message: WebSocketMessage) {
    if (!this.isConnected || !this.ws) {
      // Queue message for later
      this.messageQueue.push(message);
      return;
    }

    try {
      this.ws.send(JSON.stringify(message));
    } catch (error) {
      console.error('Failed to send WebSocket message:', error);
      this.messageQueue.push(message);
    }
  }

  // Flush queued messages
  private flushMessageQueue() {
    while (this.messageQueue.length > 0 && this.isConnected) {
      const message = this.messageQueue.shift();
      if (message) {
        this.sendMessage(message);
      }
    }
  }

  // Handle incoming messages
  private handleMessage(message: WebSocketMessage) {
    // Ignore messages from self
    if (message.userId === this.userId) {
      return;
    }

    this.emit(message.type, message);
    this.emit('message', message);
  }

  // Cell update
  updateCell(data: CellUpdateMessage) {
    this.sendMessage({
      type: 'cell_update',
      worksheetId: this.worksheetId,
      userId: this.userId,
      userName: this.userName,
      timestamp: new Date().toISOString(),
      data
    });
  }

  // Cursor movement
  moveCursor(data: CursorMoveMessage) {
    this.sendMessage({
      type: 'cursor_move',
      worksheetId: this.worksheetId,
      userId: this.userId,
      userName: this.userName,
      timestamp: new Date().toISOString(),
      data
    });
  }

  // Formula update
  updateFormula(data: CellUpdateMessage) {
    this.sendMessage({
      type: 'formula_update',
      worksheetId: this.worksheetId,
      userId: this.userId,
      userName: this.userName,
      timestamp: new Date().toISOString(),
      data
    });
  }

  // Lock worksheet for editing
  lockWorksheet() {
    this.sendMessage({
      type: 'worksheet_lock',
      worksheetId: this.worksheetId,
      userId: this.userId,
      userName: this.userName,
      timestamp: new Date().toISOString(),
      data: { lockedAt: new Date().toISOString() }
    });
  }

  // Unlock worksheet
  unlockWorksheet() {
    this.sendMessage({
      type: 'worksheet_unlock',
      worksheetId: this.worksheetId,
      userId: this.userId,
      userName: this.userName,
      timestamp: new Date().toISOString(),
      data: { unlockedAt: new Date().toISOString() }
    });
  }

  // Event listeners
  on(event: string, callback: (...args: any[]) => void) {
    if (!this.eventListeners[event]) {
      this.eventListeners[event] = [];
    }
    this.eventListeners[event].push(callback);
  }

  off(event: string, callback?: (...args: any[]) => void) {
    if (!this.eventListeners[event]) return;
    
    if (callback) {
      this.eventListeners[event] = this.eventListeners[event].filter(cb => cb !== callback);
    } else {
      this.eventListeners[event] = [];
    }
  }

  private emit(event: string, ...args: any[]) {
    if (this.eventListeners[event]) {
      this.eventListeners[event].forEach(callback => {
        try {
          callback(...args);
        } catch (error) {
          console.error('Error in event callback:', error);
        }
      });
    }
  }

  // Get connection status
  isConnectedToWebSocket(): boolean {
    return this.isConnected && this.ws?.readyState === WebSocket.OPEN;
  }

  // Disconnect
  disconnect() {
    if (this.ws) {
      // Send leave message
      this.sendMessage({
        type: 'user_leave',
        worksheetId: this.worksheetId,
        userId: this.userId,
        userName: this.userName,
        timestamp: new Date().toISOString(),
        data: { leftAt: new Date().toISOString() }
      });

      this.ws.close();
      this.ws = null;
    }
    this.isConnected = false;
    this.messageQueue = [];
  }

  // Cleanup
  destroy() {
    this.disconnect();
    this.eventListeners = {};
  }
}

// React hook for WebSocket
export function useWorksheetWebSocket(worksheetId: string, userId: string, userName: string) {
  const [client, setClient] = React.useState<WorksheetWebSocketClient | null>(null);
  const [isConnected, setIsConnected] = React.useState(false);
  const [activeUsers, setActiveUsers] = React.useState<UserInfo[]>([]);
  const [connectionError, setConnectionError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const wsClient = new WorksheetWebSocketClient(worksheetId, userId, userName);
    
    wsClient.on('connected', () => {
      setIsConnected(true);
      setConnectionError(null);
    });

    wsClient.on('disconnected', (event: { code: number; reason: string }) => {
      setIsConnected(false);
      setConnectionError(`Connection lost: ${event.reason || 'Unknown reason'}`);
    });

    wsClient.on('error', (error: any) => {
      setConnectionError(`WebSocket error: ${error.message || 'Connection failed'}`);
    });

    wsClient.on('user_join', (message: WebSocketMessage) => {
      setActiveUsers(prev => {
        const existingUser = prev.find(u => u.id === message.userId);
        if (existingUser) {
          return prev.map(u => u.id === message.userId ? {...u, isActive: true, lastSeen: new Date()} : u);
        } else {
          return [...prev, {
            id: message.userId,
            name: message.userName,
            color: generateUserColor(message.userId),
            isActive: true,
            lastSeen: new Date()
          }];
        }
      });
    });

    wsClient.on('user_leave', (message: WebSocketMessage) => {
      setActiveUsers(prev => prev.filter(u => u.id !== message.userId));
    });

    wsClient.on('cursor_move', (message: WebSocketMessage) => {
      setActiveUsers(prev => prev.map(u => 
        u.id === message.userId 
          ? {...u, cursor: message.data} 
          : u
      ));
    });

    // Connect
    wsClient.connect().catch(error => {
      console.error('Failed to connect to WebSocket:', error);
      setConnectionError('Failed to establish real-time connection');
    });

    setClient(wsClient);

    return () => {
      wsClient.destroy();
    };
  }, [worksheetId, userId, userName]);

  return {
    client,
    isConnected,
    activeUsers,
    connectionError,
    updateCell: (data: CellUpdateMessage) => client?.updateCell(data),
    moveCursor: (data: CursorMoveMessage) => client?.moveCursor(data),
    updateFormula: (data: CellUpdateMessage) => client?.updateFormula(data)
  };
}

// Generate user color for collaboration
function generateUserColor(userId: string): string {
  const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
    '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9'
  ];
  
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = userId.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  return colors[Math.abs(hash) % colors.length];
}

// Import React for hook
import React from 'react';
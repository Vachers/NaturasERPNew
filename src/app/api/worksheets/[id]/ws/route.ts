import { NextRequest, NextResponse } from 'next/server';
import { WebSocket, WebSocketServer } from 'ws';
import { IncomingMessage } from 'http';

// WebSocket server instance (singleton)
let wss: WebSocketServer | null = null;

// Active connections per worksheet
const worksheetConnections = new Map<string, Set<WebSocket & { userId?: string; userName?: string; worksheetId?: string }>>();

// User colors for collaboration
const userColors = new Map<string, string>();

// Generate color for user
function generateUserColor(userId: string): string {
  if (userColors.has(userId)) {
    return userColors.get(userId)!;
  }
  
  const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
    '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9'
  ];
  
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = userId.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  const color = colors[Math.abs(hash) % colors.length];
  userColors.set(userId, color);
  return color;
}

// Broadcast message to all users in worksheet
function broadcastToWorksheet(worksheetId: string, message: any, excludeUserId?: string) {
  const connections = worksheetConnections.get(worksheetId);
  if (!connections) return;

  const messageStr = JSON.stringify(message);
  
  connections.forEach(ws => {
    if (ws.readyState === WebSocket.OPEN && ws.userId !== excludeUserId) {
      try {
        ws.send(messageStr);
      } catch (error) {
        console.error('Error sending message to client:', error);
      }
    }
  });
}

// Initialize WebSocket Server
function initializeWebSocketServer() {
  if (wss) return wss;

  wss = new WebSocketServer({ noServer: true });

  wss.on('connection', (ws: WebSocket & { userId?: string; userName?: string; worksheetId?: string }, request: IncomingMessage) => {
    try {
      // Parse connection parameters
      const url = new URL(request.url!, `http://${request.headers.host}`);
      const worksheetId = url.pathname.split('/')[3]; // /api/worksheets/[id]/ws
      const userId = url.searchParams.get('userId') || 'anonymous';
      const userName = url.searchParams.get('userName') || 'Anonymous User';

      // Set connection properties
      ws.userId = userId;
      ws.userName = userName;
      ws.worksheetId = worksheetId;

      // Add to worksheet connections
      if (!worksheetConnections.has(worksheetId)) {
        worksheetConnections.set(worksheetId, new Set());
      }
      worksheetConnections.get(worksheetId)!.add(ws);

      console.log(`User ${userName} (${userId}) connected to worksheet ${worksheetId}`);

      // Send welcome message
      ws.send(JSON.stringify({
        type: 'connection_established',
        worksheetId,
        userId,
        userName,
        timestamp: new Date().toISOString(),
        data: {
          connectedUsers: Array.from(worksheetConnections.get(worksheetId)!).map(client => ({
            userId: client.userId,
            userName: client.userName,
            color: generateUserColor(client.userId!)
          }))
        }
      }));

      // Notify others about new user
      broadcastToWorksheet(worksheetId, {
        type: 'user_join',
        worksheetId,
        userId,
        userName,
        timestamp: new Date().toISOString(),
        data: {
          color: generateUserColor(userId),
          joinedAt: new Date().toISOString()
        }
      }, userId);

      // Handle incoming messages
      ws.on('message', (data: Buffer) => {
        try {
          const message = JSON.parse(data.toString());
          
          // Validate message structure
          if (!message.type || !message.worksheetId || !message.userId) {
            console.error('Invalid message structure:', message);
            return;
          }

          // Handle different message types
          switch (message.type) {
            case 'cell_update':
              broadcastToWorksheet(worksheetId, {
                ...message,
                timestamp: new Date().toISOString()
              }, userId);
              break;

            case 'cursor_move':
              broadcastToWorksheet(worksheetId, {
                ...message,
                timestamp: new Date().toISOString(),
                data: {
                  ...message.data,
                  color: generateUserColor(userId)
                }
              }, userId);
              break;

            case 'formula_update':
              broadcastToWorksheet(worksheetId, {
                ...message,
                timestamp: new Date().toISOString()
              }, userId);
              break;

            case 'worksheet_lock':
              broadcastToWorksheet(worksheetId, {
                ...message,
                timestamp: new Date().toISOString()
              }, userId);
              break;

            case 'worksheet_unlock':
              broadcastToWorksheet(worksheetId, {
                ...message,
                timestamp: new Date().toISOString()
              }, userId);
              break;

            case 'sheet_add':
            case 'sheet_delete':
            case 'sheet_rename':
              broadcastToWorksheet(worksheetId, {
                ...message,
                timestamp: new Date().toISOString()
              }, userId);
              break;

            default:
              console.log('Unknown message type:', message.type);
          }

        } catch (error) {
          console.error('Error processing WebSocket message:', error);
          ws.send(JSON.stringify({
            type: 'error',
            message: 'Invalid message format',
            timestamp: new Date().toISOString()
          }));
        }
      });

      // Handle connection close
      ws.on('close', (code: number, reason: Buffer) => {
        console.log(`User ${userName} (${userId}) disconnected from worksheet ${worksheetId}. Code: ${code}, Reason: ${reason.toString()}`);
        
        // Remove from connections
        const connections = worksheetConnections.get(worksheetId);
        if (connections) {
          connections.delete(ws);
          
          // Clean up empty worksheet connections
          if (connections.size === 0) {
            worksheetConnections.delete(worksheetId);
          }
        }

        // Notify others about user leaving
        broadcastToWorksheet(worksheetId, {
          type: 'user_leave',
          worksheetId,
          userId,
          userName,
          timestamp: new Date().toISOString(),
          data: {
            leftAt: new Date().toISOString(),
            reason: reason.toString() || 'Connection closed'
          }
        }, userId);
      });

      // Handle errors
      ws.on('error', (error: Error) => {
        console.error(`WebSocket error for user ${userName} (${userId}):`, error);
      });

    } catch (error) {
      console.error('Error setting up WebSocket connection:', error);
      ws.close(1011, 'Server error during setup');
    }
  });

  return wss;
}

// GET endpoint to upgrade to WebSocket
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    if (!id) {
      return new NextResponse('Worksheet ID required', { status: 400 });
    }

    // Check if this is a WebSocket upgrade request
    const upgradeHeader = request.headers.get('upgrade');
    
    if (upgradeHeader?.toLowerCase() !== 'websocket') {
      // Return information about WebSocket endpoint
      return NextResponse.json({
        success: true,
        message: 'WebSocket endpoint active',
        worksheetId: id,
        protocol: 'ws',
        activeConnections: worksheetConnections.get(id)?.size || 0,
        endpoint: `/api/worksheets/${id}/ws`,
        usage: 'Upgrade connection with WebSocket headers'
      });
    }

    // For actual WebSocket upgrade, this should be handled by the server
    // In Next.js, WebSocket upgrades need to be handled at server level
    return new NextResponse('WebSocket upgrade should be handled by server', {
      status: 426,
      headers: {
        'Upgrade': 'websocket',
        'Connection': 'Upgrade'
      }
    });

  } catch (error) {
    console.error('WebSocket GET error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'WebSocket endpoint error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// Export WebSocket server for server.ts
export { initializeWebSocketServer, worksheetConnections };

// WebSocket connection info endpoint
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    const connections = worksheetConnections.get(id);
    const activeUsers = connections ? Array.from(connections).map(ws => ({
      userId: ws.userId,
      userName: ws.userName,
      color: generateUserColor(ws.userId!),
      connectedAt: new Date().toISOString()
    })) : [];

    return NextResponse.json({
      success: true,
      data: {
        worksheetId: id,
        activeUsers,
        connectionCount: activeUsers.length,
        status: 'active'
      }
    });

  } catch (error) {
    console.error('WebSocket POST error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to get connection info',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
import { io, Socket } from 'socket.io-client';

// Points to our running backend. Replace with machine's IP (e.g. 192.168.1.X) when running on physical devices.
export const SOCKET_URL = 'http://localhost:3000';

class SocketService {
  public socket: Socket | null = null;

  connect() {
    if (this.socket) return;
    this.socket = io(SOCKET_URL);
    console.log('[SOCKET] Connected to real socket server.');
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  // Subscribe to live queue updates
  onQueueUpdate(callback: (data: { nowServing: number; department: string }) => void) {
    if (!this.socket) this.connect();
    this.socket?.on('queue_update', callback);
  }

  // Emit doctor token calls
  emitDoctorCall(token: number, department: string, hospitalId: string) {
    if (!this.socket) this.connect();
    this.socket?.emit('doctor_call_next', { token, department, hospitalId });
  }
}

export const socketService = new SocketService();

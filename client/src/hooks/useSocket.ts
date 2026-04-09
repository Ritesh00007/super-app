/**
 * Custom hook for Socket.io real-time events
 */

import { useEffect, useCallback } from "react";
import { useContext } from "react";

interface SocketContextType {
  socket: any;
  isConnected: boolean;
}

// Placeholder for Socket context - will be created separately
export function useSocket() {
  const emit = useCallback((event: string, data?: any) => {
    // Emit socket event
    if (typeof window !== "undefined") {
      const socket = (window as any).socket;
      if (socket) {
        socket.emit(event, data);
      }
    }
  }, []);

  const on = useCallback((event: string, callback: (data: any) => void) => {
    if (typeof window !== "undefined") {
      const socket = (window as any).socket;
      if (socket) {
        socket.on(event, callback);
        return () => socket.off(event, callback);
      }
    }
    return () => {};
  }, []);

  const off = useCallback((event: string, callback?: (data: any) => void) => {
    if (typeof window !== "undefined") {
      const socket = (window as any).socket;
      if (socket) {
        socket.off(event, callback);
      }
    }
  }, []);

  return { emit, on, off };
}

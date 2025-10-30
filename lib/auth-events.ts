"use client";

type AuthEventListener = () => void;

const unauthorizedListeners = new Set<AuthEventListener>();
let pendingUnauthorized = false;

export const authEvents = {
  onUnauthorized(listener: AuthEventListener) {
    unauthorizedListeners.add(listener);

    if (pendingUnauthorized) {
      queueMicrotask(() => {
        try {
          listener();
        } finally {
          pendingUnauthorized = false;
        }
      });
    }

    return () => {
      unauthorizedListeners.delete(listener);
    };
  },
  emitUnauthorized() {
    if (!unauthorizedListeners.size) {
      pendingUnauthorized = true;
      return;
    }

    unauthorizedListeners.forEach((listener) => {
      try {
        listener();
      } catch (error) {
        console.error("auth unauthorized listener failed", error);
      }
    });
    pendingUnauthorized = false;
  }
};

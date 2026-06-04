let accessToken: string | null = null;
const listeners = new Set<(token: string | null) => void>();

export const authToken = {
  get(): string | null {
    return accessToken;
  },
  set(token: string | null): void {
    accessToken = token;
    for (const listener of listeners) listener(token);
  },
  clear(): void {
    accessToken = null;
    for (const listener of listeners) listener(null);
  },
  subscribe(listener: (token: string | null) => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};

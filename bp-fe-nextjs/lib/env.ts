export const env = {
  apiUrl:
    process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000',
  appName: process.env.NEXT_PUBLIC_APP_NAME ?? 'My App',
} as const;

export const apiBaseUrl = `${env.apiUrl.replace(/\/$/, '')}/api/v1`;

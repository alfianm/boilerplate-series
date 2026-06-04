import { wrapper } from 'axios-cookiejar-support';
import { CookieJar } from 'tough-cookie';
import axios from 'axios';

// Standalone reimplementation paralel dengan lib/api-client.ts (server-side):
// pastikan cookies HttpOnly otomatis terkirim antar-call.

const BASE = 'http://localhost:5001/api/v1';
const ORIGIN = 'http://localhost:3000';

const jar = new CookieJar();
const client = wrapper(
  axios.create({
    baseURL: BASE,
    jar,
    withCredentials: true,
    headers: { 'Content-Type': 'application/json', Origin: ORIGIN },
  }),
);

let accessToken = null;

client.interceptors.request.use((cfg) => {
  if (accessToken) cfg.headers.Authorization = `Bearer ${accessToken}`;
  return cfg;
});

let retryCount = 0;
client.interceptors.response.use(
  (r) => r,
  async (err) => {
    if (
      err.response?.status === 401 &&
      !err.config._retry &&
      !err.config.url.includes('/auth/refresh') &&
      !err.config.url.includes('/auth/login')
    ) {
      err.config._retry = true;
      retryCount++;
      const r = await client.post('/auth/refresh');
      accessToken = r.data?.data?.accessToken ?? null;
      err.config.headers.Authorization = `Bearer ${accessToken}`;
      return client.request(err.config);
    }
    return Promise.reject(err);
  },
);

const ts = Date.now();
const email = `fe+${ts}@example.com`;
const pass = 'Password123!';

// 1. Register
const reg = await client.post('/auth/register', { name: 'FE Smoke', email, password: pass });
console.log('register:', reg.status, reg.data.success);

// 2. Login
const login = await client.post('/auth/login', { email, password: pass });
accessToken = login.data.data.accessToken;
console.log('login:', login.status, '— token len:', accessToken.length);
console.log('cookies after login:', (await jar.getCookies(BASE)).map((c) => `${c.key}=${c.value.slice(0, 12)}…`));

// 3. /auth/me
const me = await client.get('/auth/me');
console.log('me:', me.status, '— user:', me.data.data.user.email);

// 4. Simulasi token expired → kirim Bearer invalid, harus auto-refresh & retry
const oldToken = accessToken;
accessToken = 'invalid.token.here';
const me2 = await client.get('/auth/me');
console.log('me with bad token (auto-refresh):', me2.status, 'retried:', retryCount, '— user:', me2.data.data.user.email);
console.log('token changed after retry:', accessToken !== oldToken && accessToken !== 'invalid.token.here');

// 5. Profile update
const userId = me.data.data.user.id;
const upd = await client.patch(`/users/${userId}`, { name: 'Nama Baru' });
console.log('update profile:', upd.status, '— name:', upd.data.data.user.name);

// 6. Logout
const out = await client.post('/auth/logout');
console.log('logout:', out.status);

// 7. Refresh setelah logout — harus 401
try {
  await client.post('/auth/refresh');
  console.log('refresh after logout: UNEXPECTED success');
} catch (e) {
  console.log('refresh after logout:', e.response?.status, '(expected 401)');
}

console.log('\n✅ FE simulasi selesai.');

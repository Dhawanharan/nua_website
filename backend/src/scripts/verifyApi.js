const { spawn } = require('child_process');
const assert = require('assert');
const path = require('path');

const backendDir = path.resolve(__dirname, '../..');

function startServer(port) {
  return new Promise((resolve, reject) => {
    const server = spawn('node', ['src/server.js'], {
      cwd: backendDir,
      env: {
        ...process.env,
        PORT: String(port),
        JWT_SECRET: process.env.JWT_SECRET || 'ci_test_jwt_secret_123',
        SUPABASE_URL: '',
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    let stderr = '';
    const timer = setTimeout(() => {
      server.kill();
      reject(new Error(`Server startup timed out. stderr: ${stderr}`));
    }, 8000);

    server.stdout.on('data', (chunk) => {
      if (chunk.toString().includes('running on port')) {
        clearTimeout(timer);
        resolve(server);
      }
    });

    server.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
    });

    server.on('exit', (code) => {
      if (code !== null && code !== 0) {
        clearTimeout(timer);
        reject(new Error(`Server exited early with code ${code}. stderr: ${stderr}`));
      }
    });
  });
}

async function runVerification() {
  // 1. Fail-fast JWT_SECRET check
  const { getJwtSecret } = require('../config/jwt');
  const prevSecret = process.env.JWT_SECRET;
  delete process.env.JWT_SECRET;
  assert.throws(() => getJwtSecret(), /JWT_SECRET/);
  console.log('PASS: getJwtSecret() throws when JWT_SECRET is missing');
  if (prevSecret) process.env.JWT_SECRET = prevSecret;

  // 2. Spawn server on isolated test port and wait until listening
  const port = 5059;
  const server = await startServer(port);

  try {
    const base = `http://127.0.0.1:${port}`;

    // Health check
    let res = await fetch(`${base}/api/health`);
    assert.strictEqual(res.status, 200);
    console.log('PASS: GET /api/health -> 200');

    // Public read endpoints
    res = await fetch(`${base}/api/events?page=1&limit=5`);
    assert.strictEqual(res.status, 200);
    console.log('PASS: GET /api/events?page=1&limit=5 -> 200');

    res = await fetch(`${base}/api/committee?page=1&limit=5`);
    assert.strictEqual(res.status, 200);
    console.log('PASS: GET /api/committee?page=1&limit=5 -> 200');

    // Unauthenticated write/upload must return 401
    for (const [method, endpoint] of [
      ['POST', '/api/events'],
      ['PUT', '/api/events/1'],
      ['DELETE', '/api/events/1'],
      ['POST', '/api/upload'],
      ['GET', '/api/contact'],
      ['GET', '/api/social-posts'],
      ['POST', '/api/social-posts'],
      ['POST', '/api/social-posts/process-scheduled'],
      ['GET', '/api/documents'],
      ['POST', '/api/documents'],
    ]) {
      res = await fetch(`${base}${endpoint}`, { method });
      assert.strictEqual(res.status, 401, `${method} ${endpoint} expected 401`);
      console.log(`PASS: ${method} ${endpoint} (no token) -> 401`);
    }

    // Contact validation & submission
    res = await fetch(`${base}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'A', email: 'bad', message: 'hi' }),
    });
    assert.strictEqual(res.status, 400);
    console.log('PASS: POST /api/contact (invalid payload) -> 400');

    res = await fetch(`${base}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Student',
        email: 'student@example.com',
        message: 'Interested in the upcoming O/L seminar.',
      }),
    });
    assert.strictEqual(res.status, 201);
    console.log('PASS: POST /api/contact (valid payload) -> 201');

    // CORS enforcement
    res = await fetch(`${base}/api/health`, { headers: { Origin: 'https://evil.example.com' } });
    assert.strictEqual(res.status, 403);
    console.log('PASS: Disallowed CORS Origin -> 403');

    res = await fetch(`${base}/api/health`, { headers: { Origin: 'https://nua-ug.vercel.app' } });
    assert.strictEqual(res.status, 200);
    console.log('PASS: Allowed CORS Origin -> 200');

    // Login rate limiting
    let lastStatus = 0;
    for (let i = 0; i < 11; i++) {
      res = await fetch(`${base}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'admin@example.com', password: 'wrong' }),
      });
      lastStatus = res.status;
    }
    assert.strictEqual(lastStatus, 429);
    console.log('PASS: POST /api/auth/login rate limit (11th attempt) -> 429');

    // Dry-run social publisher dispatch verification
    const { dispatchPostToPlatforms } = require('../services/socialPublisher');
    const prevDryRun = process.env.SOCIAL_DRY_RUN;
    process.env.SOCIAL_DRY_RUN = 'true';
    const dispatchRes = await dispatchPostToPlatforms({
      imageUrl: 'https://example.com/poster.jpg',
      caption: 'NUA O/L Seminar 2026',
      platforms: ['facebook', 'instagram', 'linkedin'],
    });
    assert.strictEqual(dispatchRes.status, 'published');
    assert.strictEqual(dispatchRes.publish_results.facebook.dryRun, true);
    assert.strictEqual(dispatchRes.publish_results.instagram.dryRun, true);
    assert.strictEqual(dispatchRes.publish_results.linkedin.dryRun, true);
    console.log('PASS: dispatchPostToPlatforms dry-run (FB, IG, LI) -> published');
    if (prevDryRun !== undefined) process.env.SOCIAL_DRY_RUN = prevDryRun;
    else delete process.env.SOCIAL_DRY_RUN;

    // Document payload gzip compression roundtrip check
    const { compressPayload, decompressPayload } = require('../controllers/documentsController');
    const sampleDoc = {
      eventName: 'GCE O/L Seminar 2026',
      venue: 'Wellington T.M.V',
      body: 'A'.repeat(400),
    };
    const compressed = compressPayload(sampleDoc);
    assert.ok(compressed.length < JSON.stringify(sampleDoc).length, 'Compressed payload should be smaller');
    assert.deepStrictEqual(decompressPayload(compressed), sampleDoc);
    console.log('PASS: documentsController gzip compress/decompress roundtrip');
  } finally {
    server.kill();
  }
}

runVerification().catch((err) => {
  console.error('VERIFICATION FAILED:', err);
  process.exit(1);
});

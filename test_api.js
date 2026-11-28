/**
 * test_api.js — Tests for the four API handlers using a mock Supabase.
 *
 * Run:  node test_api.js
 *
 * No dependencies required — uses only Node.js built-ins.
 */

// ── Mock Supabase via global fetch ──────────────────────────────
let mockFetchResponses = [];
let fetchCalls = [];

global.fetch = async (url, opts = {}) => {
  fetchCalls.push({ url, ...opts });
  const next = mockFetchResponses.shift() || { ok: true, status: 200, body: [] };
  return {
    ok: next.ok,
    status: next.status,
    headers: { get: (k) => next.headers?.[k] || null },
    json: async () => next.body,
    text: async () => JSON.stringify(next.body),
  };
};

// ── Setup env ───────────────────────────────────────────────────
process.env.SUPABASE_URL = "https://mock.supabase.co";
process.env.SUPABASE_ANON_KEY = "mock-anon-key";
process.env.SUPABASE_SERVICE_KEY = "mock-service-key";

// ── Load handlers ───────────────────────────────────────────────
const contactHandler   = require("./api/contact.js");
const projectsHandler  = require("./api/projects.js");
const portfolioHandler = require("./api/portfolio.js");
const configHandler    = require("./api/config.js");

// ── Test helpers ────────────────────────────────────────────────
let passed = 0;
let failed = 0;

function makeReq(method, body = {}, headers = {}) {
  return {
    method,
    body,
    headers: { "x-forwarded-for": "1.2.3.4", ...headers },
    socket: { remoteAddress: "1.2.3.4" },
  };
}

function makeRes() {
  const res = {
    _status: null,
    _body: null,
    _headers: {},
    setHeader(k, v) { res._headers[k] = v; return res; },
    status(code) { res._status = code; return res; },
    json(obj) { res._body = obj; return res; },
    end() { return res; },
  };
  return res;
}

function assert(label, condition) {
  if (condition) {
    passed++;
    console.log(`  ✓ ${label}`);
  } else {
    failed++;
    console.log(`  ✗ ${label}`);
  }
}

function resetMocks() {
  mockFetchResponses = [];
  fetchCalls = [];
}

// ── Tests ───────────────────────────────────────────────────────

async function testContact() {
  console.log("\n── /api/contact ──");

  // Test: rejects GET
  resetMocks();
  let req = makeReq("GET");
  let res = makeRes();
  await contactHandler(req, res);
  assert("Rejects GET", res._status === 405);

  // Test: rejects empty body
  resetMocks();
  req = makeReq("POST", { name: "", email: "", message: "" });
  res = makeRes();
  await contactHandler(req, res);
  assert("Rejects empty fields", res._status === 400);

  // Test: rejects invalid email
  resetMocks();
  req = makeReq("POST", { name: "Test", email: "bad", message: "Hello world from portfolio" });
  res = makeRes();
  await contactHandler(req, res);
  assert("Rejects invalid email", res._status === 400 && res._body.error.includes("email"));

  // Test: rejects short message
  resetMocks();
  req = makeReq("POST", { name: "Test", email: "a@b.com", message: "Hi" });
  res = makeRes();
  await contactHandler(req, res);
  assert("Rejects short message", res._status === 400);

  // Test: honeypot triggers silent accept
  resetMocks();
  req = makeReq("POST", { name: "Bot", email: "bot@x.com", message: "Hello world from portfolio", website: "http://spam.com" });
  res = makeRes();
  await contactHandler(req, res);
  assert("Honeypot → silent 200", res._status === 200 && res._body.success === true);
  assert("Honeypot → no fetch calls", fetchCalls.length === 0);

  // Test: too many links
  resetMocks();
  req = makeReq("POST", {
    name: "Test",
    email: "a@b.com",
    message: "Check http://a.com http://b.com http://c.com http://d.com these links",
  });
  res = makeRes();
  await contactHandler(req, res);
  assert("Rejects >3 links", res._status === 400 && res._body.error.includes("links"));

  // Test: rate limit hit (5 existing)
  resetMocks();
  mockFetchResponses = [
    { ok: true, status: 200, body: [], headers: { "content-range": "0-4/5" } },
  ];
  req = makeReq("POST", { name: "Test", email: "a@b.com", message: "Hello world from portfolio" });
  res = makeRes();
  await contactHandler(req, res);
  assert("Rate limit → 429", res._status === 429);

  // Test: successful insert
  resetMocks();
  mockFetchResponses = [
    { ok: true, status: 200, body: [], headers: { "content-range": "0-0/1" } }, // count
    { ok: true, status: 201, body: null },   // rate limit insert
    { ok: true, status: 201, body: null },   // message insert
  ];
  req = makeReq("POST", { name: "Test User", email: "test@example.com", message: "Hello from portfolio site, great work!" });
  res = makeRes();
  await contactHandler(req, res);
  assert("Valid submit → 200", res._status === 200 && res._body.success === true);

  // Test: minimum fill-time (too fast)
  resetMocks();
  req = makeReq("POST", { name: "Fast", email: "a@b.com", message: "Hello world from portfolio", _t: Date.now() - 500 });
  res = makeRes();
  await contactHandler(req, res);
  assert("Too-fast submit → silent 200", res._status === 200 && res._body.success === true);
  assert("Too-fast submit → no DB calls", fetchCalls.length === 0);
}

async function testProjects() {
  console.log("\n── /api/projects ──");

  // Test: rejects POST
  resetMocks();
  let req = makeReq("POST");
  let res = makeRes();
  await projectsHandler(req, res);
  assert("Rejects POST", res._status === 405);

  // Test: returns projects
  resetMocks();
  const mockProjects = [{ id: "1", title: "Test" }];
  mockFetchResponses = [{ ok: true, status: 200, body: mockProjects }];
  req = makeReq("GET");
  res = makeRes();
  await projectsHandler(req, res);
  assert("Returns projects", res._status === 200 && Array.isArray(res._body));
  assert("Has Cache-Control", !!res._headers["Cache-Control"]);

  // Test: handles Supabase error
  resetMocks();
  mockFetchResponses = [{ ok: false, status: 500, body: "error" }];
  req = makeReq("GET");
  res = makeRes();
  await projectsHandler(req, res);
  assert("Supabase error → 502", res._status === 502);
}

async function testPortfolio() {
  console.log("\n── /api/portfolio ──");

  // Test: returns portfolio info
  resetMocks();
  mockFetchResponses = [{ ok: true, status: 200, body: [{ section: "tagline" }] }];
  let req = makeReq("GET");
  let res = makeRes();
  await portfolioHandler(req, res);
  assert("Returns data", res._status === 200 && Array.isArray(res._body));
}

async function testConfig() {
  console.log("\n── /api/config ──");

  // Test: returns config
  resetMocks();
  let req = makeReq("GET");
  let res = makeRes();
  await configHandler(req, res);
  assert("Returns URL and anon key", res._status === 200 && res._body.supabaseUrl && res._body.supabaseAnonKey);
  assert("Does NOT return service key", !res._body.supabaseServiceKey);
}

// ── Run ─────────────────────────────────────────────────────────
(async () => {
  await testContact();
  await testProjects();
  await testPortfolio();
  await testConfig();

  console.log(`\n${"═".repeat(40)}`);
  console.log(`  ${passed} passed, ${failed} failed`);
  console.log(`${"═".repeat(40)}\n`);
  process.exit(failed > 0 ? 1 : 0);
})();

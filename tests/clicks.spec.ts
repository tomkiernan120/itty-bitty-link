import { test, expect } from '@playwright/test';
import { buildClickData } from '../src/utils/clicks';

const SECRET = 'test-secret';
const DESKTOP_UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15';

function request(headers: Record<string, string> = {}) {
  return new Request('https://example.test/r/abc123', { headers });
}

// Pure functions: run once, under Chromium only
test.beforeEach(({ browserName }) => {
  test.skip(browserName !== 'chromium', 'pure function test, runs once');
});

test.describe('buildClickData', () => {
  test('keeps only the referrer hostname', () => {
    const data = buildClickData(request({ referer: 'https://news.example.com/story?id=42&utm=x' }), 'link-1', SECRET);
    expect(data.referrerHost).toBe('news.example.com');
  });

  test('stores no referrer when the header is missing or not a URL', () => {
    expect(buildClickData(request(), 'link-1', SECRET).referrerHost).toBeNull();
    expect(buildClickData(request({ referer: 'not a url' }), 'link-1', SECRET).referrerHost).toBeNull();
  });

  test('decodes the percent-encoded city from Vercel', () => {
    const data = buildClickData(request({ 'x-vercel-ip-city': 'Llanfair%20PG' }), 'link-1', SECRET);
    expect(data.city).toBe('Llanfair PG');
  });

  test('reads country and region from Vercel headers', () => {
    const data = buildClickData(request({ 'x-vercel-ip-country': 'GB', 'x-vercel-ip-country-region': 'WLS' }), 'link-1', SECRET);
    expect(data.country).toBe('GB');
    expect(data.region).toBe('WLS');
  });

  test('gives no visitor hash without an IP address', () => {
    expect(buildClickData(request({ 'user-agent': DESKTOP_UA }), 'link-1', SECRET).visitorHash).toBeNull();
  });

  test('hashes the IP without storing it, and the hash is stable for the same visitor and link', () => {
    const headers = { 'x-forwarded-for': '203.0.113.7, 10.0.0.1', 'user-agent': DESKTOP_UA };
    const first = buildClickData(request(headers), 'link-1', SECRET).visitorHash;
    const second = buildClickData(request(headers), 'link-1', SECRET).visitorHash;

    expect(first).toMatch(/^[0-9a-f]{64}$/);
    expect(first).toBe(second);
    expect(first).not.toContain('203.0.113.7');
  });

  test('a different link gives a different hash for the same visitor', () => {
    const headers = { 'x-forwarded-for': '203.0.113.7', 'user-agent': DESKTOP_UA };
    const a = buildClickData(request(headers), 'link-1', SECRET).visitorHash;
    const b = buildClickData(request(headers), 'link-2', SECRET).visitorHash;

    expect(a).not.toBe(b);
  });

  test('a different secret gives a different hash', () => {
    const headers = { 'x-forwarded-for': '203.0.113.7', 'user-agent': DESKTOP_UA };
    const a = buildClickData(request(headers), 'link-1', SECRET).visitorHash;
    const b = buildClickData(request(headers), 'link-1', 'another-secret').visitorHash;

    expect(a).not.toBe(b);
  });

  test('reports a desktop browser as a desktop, not a bot', () => {
    const data = buildClickData(request({ 'user-agent': DESKTOP_UA }), 'link-1', SECRET);
    expect(data.device).toBe('desktop');
    expect(data.isBot).toBe(false);
    expect(data.browser).toBeTruthy();
    expect(data.os).toBeTruthy();
  });

  test('flags a known crawler as a bot', () => {
    const data = buildClickData(request({ 'user-agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' }), 'link-1', SECRET);
    expect(data.isBot).toBe(true);
  });
});

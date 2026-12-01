import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { serveDir } from '../../scripts/lib/serve.mjs';

let root = '';
let server: { url: string; close: () => Promise<void> };

beforeAll(async () => {
  root = await mkdtemp(join(tmpdir(), 'serve-'));
  await writeFile(join(root, 'index.html'), '<h1>home</h1>');
  await writeFile(join(root, '404.html'), '<h1>off track</h1>');
  await mkdir(join(root, 'work'));
  await writeFile(join(root, 'work', 'index.html'), '<h1>work</h1>');
  await writeFile(join(root, 'font.woff2'), 'wOF2');
  server = await serveDir(root);
});

afterAll(async () => {
  await server.close();
  await rm(root, { recursive: true, force: true });
});

describe('serveDir', () => {
  it('serves index.html for the root and for directories', async () => {
    const home = await fetch(`${server.url}/`);
    expect(home.status).toBe(200);
    expect(home.headers.get('content-type')).toContain('text/html');
    expect(await home.text()).toBe('<h1>home</h1>');
    expect(await (await fetch(`${server.url}/work/`)).text()).toBe('<h1>work</h1>');
  });

  it('sends the right type for a font', async () => {
    const font = await fetch(`${server.url}/font.woff2`);
    expect(font.headers.get('content-type')).toBe('font/woff2');
  });

  it('answers a missing path with 404.html and status 404', async () => {
    const missing = await fetch(`${server.url}/nope/`);
    expect(missing.status).toBe(404);
    expect(await missing.text()).toBe('<h1>off track</h1>');
  });

  it('answers a malformed percent-encoded path with 400 and stays up', async () => {
    const malformed = await fetch(`${server.url}/%`);
    expect(malformed.status).toBe(400);
    const followUp = await fetch(`${server.url}/`);
    expect(followUp.status).toBe(200);
  });

  it('refuses paths outside the root', async () => {
    const escape = await fetch(`${server.url}/%2e%2e%2f%2e%2e%2fetc%2fpasswd`);
    expect(escape.status).toBe(403);
    expect(await escape.text()).not.toContain('root:');
  });

  it('resolves encoded dot segments that stay inside the root', async () => {
    const inside = await fetch(`${server.url}/%2e%2e/%2e%2e/etc/passwd`);
    expect(inside.status).toBe(404);
    expect(await inside.text()).not.toContain('root:');
  });

  it('answers a protocol-relative path with 404 instead of the home page', async () => {
    const protoRel = await fetch(`${server.url}//evil.com`);
    expect(protoRel.status).toBe(404);
    expect(await protoRel.text()).toBe('<h1>off track</h1>');
  });
});

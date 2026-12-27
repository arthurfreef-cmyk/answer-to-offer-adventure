import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';

const source = readFileSync('public/utmify-utms.js', 'utf8');
async function runGate(options: { country?: string; host?: string; fail?: boolean; ok?: boolean; gpc?: boolean; denied?: boolean; pendingDenial?: boolean; storageFail?: boolean } = {}) {
  const scripts: { src?: string; async?: boolean; defer?: boolean; attributes: Record<string, string>; setAttribute: (key: string, value: string) => void }[] = [];
  let denied = options.denied ?? false;
  const sandbox = {
    navigator: { globalPrivacyControl: options.gpc ?? false },
    localStorage: { getItem: (key: string) => {
      if (options.storageFail) throw new Error('blocked');
      return key === 'cookie_consent_advertising' && denied ? JSON.stringify({ choice: 'denied' }) : null;
    } },
    location: { hostname: 'example.test', href: 'https://example.test/funil.html' },
    window: {} as unknown,
    parent: {} as unknown,
    URL, URLSearchParams, AbortSignal,
    fetch: async () => {
      if (options.fail) throw new Error('unavailable');
      if (options.pendingDenial) denied = true;
      return { ok: options.ok ?? true, text: async () => `h=${options.host ?? 'example.test'}\nloc=${options.country ?? 'BR'}\n` };
    },
    document: { createElement: () => {
      const tag = { attributes: {} as Record<string, string>, setAttribute(key: string, value: string) { this.attributes[key] = value; } };
      return tag;
    }, head: { appendChild: (tag: typeof scripts[number]) => scripts.push(tag) } },
    completion: Promise.resolve(),
  };
  sandbox.window = sandbox;
  sandbox.parent = sandbox.window;
  // Await the actual gate, without introducing timing-based sleeps.
  runInNewContext(source.replace('void install();', 'completion = install();'), sandbox);
  await sandbox.completion;
  return scripts;
}

describe('UTMify sem aviso de consentimento', () => {
  it('carrega uma vez em região permitida com os atributos enviados', async () => {
    const scripts = await runGate();
    expect(scripts).toHaveLength(1);
    expect(scripts[0]?.src).toBe('https://cdn.utmify.com.br/scripts/utms/latest.js');
    expect(scripts[0]?.attributes).toEqual({ 'data-utmify-prevent-xcod-sck': '', 'data-utmify-prevent-subids': '' });
  });
  it.each(['DE', 'FR', 'PT', 'GB', 'CH', 'CA', 'NO', 'GF', 'XX', 'T1', 'ZZ', '', 'BR\nloc=DE'])('bloqueia a região restrita ou desconhecida %s', async country => {
    expect(await runGate({ country })).toHaveLength(0);
  });
  it.each([{ fail: true }, { ok: false }, { host: 'proxy.test' }])('bloqueia localização não confirmada %j', async options => {
    expect(await runGate(options)).toHaveLength(0);
  });
  it.each([{ gpc: true }, { denied: true }, { pendingDenial: true }, { storageFail: true }])('respeita privacidade %j', async options => {
    expect(await runGate(options)).toHaveLength(0);
  });
  it('instala somente na página principal e preserva checkout', () => {
    const main = readFileSync('public/funil.html', 'utf8');
    expect(main.match(/src="\/utmify-utms.js"/g)).toHaveLength(1);
    expect(main).toContain('offer=0601SU6&amp;code=direct');
    expect(readFileSync('public/demonstracao.html', 'utf8')).not.toContain('utmify-utms.js');
    expect(readFileSync('public/prototipo-design.html', 'utf8')).not.toContain('utmify-utms.js');
  });
});

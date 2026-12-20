import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import test from 'node:test';

function build(t, url = '', ...args) {
  const cwd = mkdtempSync(join(tmpdir(), 'terra-build-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  cpSync('public', join(cwd, 'public'), { recursive: true });
  execFileSync(process.execPath, [resolve('scripts/build.mjs'), ...args], {
    cwd,
    stdio: 'pipe',
    env: { ...process.env, SITE_URL: url, GOOGLE_SITE_VERIFICATION: 'codigo-de-teste' },
  });
  const path = file => join(cwd, 'dist', file);
  return { read: file => readFileSync(path(file), 'utf8'), exists: file => existsSync(path(file)) };
}

test('GitHub Pages usa o prefixo do projeto', t => {
  const { read } = build(t);
  const url = 'https://franciscoknebel.github.io/terrasports/';
  assert.ok(read('index.html').includes(`rel="canonical" href="${url}"`));
  assert.ok(read('sitemap.xml').includes(`<loc>${url}</loc>`));
});

test('domínio próprio atualiza as URLs e divulga o sitemap', t => {
  const { read } = build(t, 'https://academia.test');
  const html = read('index.html');
  assert.match(html, /name="google-site-verification" content="codigo-de-teste"/);
  assert.doesNotMatch(html, /noindex|github\.io/);
  assert.ok(html.includes('https://academia.test/assets/cordas.webp'));
  assert.ok(read('robots.txt').includes('Sitemap: https://academia.test/sitemap.xml'));
  assert.ok(read('sitemap.xml').includes('<loc>https://academia.test/</loc>'));
});

test('homologação não indexa nem verifica a propriedade', t => {
  const { read, exists } = build(t, 'https://academia.test', '--staging');
  const html = read('homologacao/index.html');
  assert.match(html, /noindex, nofollow/);
  assert.doesNotMatch(html, /canonical|google-site-verification|academia\.test/);
  assert.equal(exists('homologacao/sitemap.xml'), false);
  assert.equal(exists('sitemap.xml'), false);
});

test('impede a publicação do domínio de exemplo', t => {
  assert.throws(() => build(t, 'https://terra-sports.example/'), /SITE_URL deve ser/);
});

import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';

function githubPagesUrl() {
  const { GITHUB_ACTIONS, GITHUB_REPOSITORY } = process.env;
  if (GITHUB_ACTIONS !== 'true' || !GITHUB_REPOSITORY) return;
  const [owner, repo] = GITHUB_REPOSITORY.split('/');
  const host = owner.toLowerCase() + '.github.io';
  return 'https://' + host + (repo.toLowerCase() === host ? '/' : '/' + repo + '/');
}

// Use the same address for Astro's asset paths, canonical links and public metadata.
const env = loadEnv(process.env.NODE_ENV || 'production', process.cwd(), 'PUBLIC_');
const address = env.PUBLIC_SITE_ORIGIN?.trim() || githubPagesUrl();
const site = address ? new URL(address) : undefined;
if (site && (site.protocol !== 'https:' || !site.hostname.includes('.') ||
    /\.(localhost|example|invalid|test|local)$/.test(site.hostname) ||
    /^\d+(\.\d+){3}$/.test(site.hostname) || site.username || site.password ||
    site.search || site.hash || !/^\/(?:[\w.-]+\/)*[\w.-]*$/.test(site.pathname))) {
  throw new Error('Set PUBLIC_SITE_ORIGIN to an HTTPS website URL, optionally including a project path.');
}

export default defineConfig({
  site: site?.origin,
  base: site?.pathname || '/',
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
});

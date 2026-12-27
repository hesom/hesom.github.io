const email = import.meta.env.PUBLIC_CONTACT_EMAIL?.trim();
if (email && !/^[^\s@?&#/]+@[^\s@?&#/]+\.[^\s@?&#/]+$/.test(email)) {
  throw new Error('PUBLIC_CONTACT_EMAIL must be a single, plain email address.');
}
export const contactEmail = email || null;

const origin = import.meta.env.PUBLIC_SITE_ORIGIN?.trim();
function siteOrigin(value: string) {
  const url = new URL(value);
  if (url.protocol !== 'https:' || !url.hostname.includes('.') ||
      /\.(localhost|example|invalid|test|local)$/.test(url.hostname) ||
      /^\d+(\.\d+){3}$/.test(url.hostname) ||
      url.username || url.password || url.search || url.hash || url.pathname !== '/') {
    throw new Error('Set PUBLIC_SITE_ORIGIN to a public HTTPS origin without a path, or leave it blank.');
  }
  return url.origin;
}
export const publicOrigin = origin ? siteOrigin(origin) : null;

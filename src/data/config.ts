const email = import.meta.env.PUBLIC_CONTACT_EMAIL?.trim();
if (email && !/^[^\s@?&#/]+@[^\s@?&#/]+\.[^\s@?&#/]+$/.test(email)) {
  throw new Error('PUBLIC_CONTACT_EMAIL must be a single, plain email address.');
}
export const contactEmail = email || null;

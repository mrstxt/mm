// Only established browser push gateways are accepted; clients cannot make the server request arbitrary URLs.
export function isSafePushEndpoint(value: unknown): value is string {
  if (typeof value !== 'string' || value.length > 2048) return false;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password || (url.port && url.port !== '443') || url.hash) return false;
    const h = url.hostname.toLowerCase();
    return h === 'fcm.googleapis.com' || h === 'updates.push.services.mozilla.com' || h === 'web.push.apple.com' || h.endsWith('.push.apple.com') || h === 'notify.windows.com' || h.endsWith('.notify.windows.com');
  } catch { return false; }
}
export function isPushKey(value: unknown): value is string {
  return typeof value === 'string' && value.length >= 16 && value.length <= 256 && /^[A-Za-z0-9_-]+$/.test(value);
}

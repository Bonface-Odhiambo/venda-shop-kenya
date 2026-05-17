/**
 * Converts a Tigris storage URL to a proxied URL that will generate a signed URL
 * This is necessary because the Tigris bucket doesn't allow public read access
 */
export function getProxiedImageUrl(url: string | undefined | null): string {
  console.log('[getProxiedImageUrl] Input URL:', url);
  
  if (!url || url.trim() === '') {
    console.warn('[getProxiedImageUrl] URL is null, undefined, or empty - returning fallback');
    return '/venda-logo.png';
  }
  
  // If it's already a local URL, return as is
  if (url.startsWith('/')) {
    console.log('[getProxiedImageUrl] Local URL detected, returning as-is');
    return url;
  }
  
  // If it's an external URL (like Unsplash), return as is
  if (url.includes('unsplash.com')) {
    console.log('[getProxiedImageUrl] Unsplash URL detected, returning as-is');
    return url;
  }
  
  try {
    // Extract the key from Tigris URL
    // Format: https://bucket.fly.storage.tigris.dev/key
    const urlObj = new URL(url);
    const key = urlObj.pathname.substring(1); // Remove leading slash
    
    console.log('[getProxiedImageUrl] Extracted key:', key);
    
    if (!key || key.trim() === '') {
      console.error('[getProxiedImageUrl] Empty key extracted from URL:', url);
      return '/venda-logo.png';
    }
    
    // Return proxied URL
    const proxiedUrl = `/api/image-proxy?key=${encodeURIComponent(key)}`;
    console.log('[getProxiedImageUrl] Generated proxied URL:', proxiedUrl);
    return proxiedUrl;
  } catch (error) {
    console.error('[getProxiedImageUrl] Failed to parse URL:', url, error);
    return '/venda-logo.png';
  }
}

/**
 * Sanitize malformed URLs (legacy function for backwards compatibility)
 */
export function sanitizeImageUrl(url: string | undefined | null): string {
  if (!url) return '/venda-logo.png';
  
  // Fix URLs with duplicate https:// protocol
  const duplicateProtocolRegex = /^https?:\/\/[^/]+\.https?:\/\//;
  if (duplicateProtocolRegex.test(url)) {
    const match = url.match(/\.https?:\/\/(.+)$/);
    if (match) {
      return `https://${match[1]}`;
    }
  }
  
  return url;
}

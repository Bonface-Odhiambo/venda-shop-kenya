import { describe, it, expect, beforeEach, vi } from 'vitest';
import { rateLimit, getIP, getIdentifier } from '@/lib/rate-limit';
import { NextRequest } from 'next/server';

describe('Rate Limiting', () => {
  describe('getIP', () => {
    it('should extract IP from x-forwarded-for header', () => {
      const req = new NextRequest('http://localhost:3000', {
        headers: {
          'x-forwarded-for': '192.168.1.1, 10.0.0.1',
        },
      });

      const ip = getIP(req);
      expect(ip).toBe('192.168.1.1');
    });

    it('should extract IP from x-real-ip header', () => {
      const req = new NextRequest('http://localhost:3000', {
        headers: {
          'x-real-ip': '192.168.1.1',
        },
      });

      const ip = getIP(req);
      expect(ip).toBe('192.168.1.1');
    });

    it('should return unknown if no IP headers present', () => {
      const req = new NextRequest('http://localhost:3000');
      const ip = getIP(req);
      expect(ip).toBe('unknown');
    });
  });

  describe('getIdentifier', () => {
    it('should use user ID if provided', () => {
      const req = new NextRequest('http://localhost:3000');
      const identifier = getIdentifier(req, 'user123');
      expect(identifier).toBe('user:user123');
    });

    it('should use IP if no user ID provided', () => {
      const req = new NextRequest('http://localhost:3000', {
        headers: {
          'x-forwarded-for': '192.168.1.1',
        },
      });
      const identifier = getIdentifier(req);
      expect(identifier).toBe('ip:192.168.1.1');
    });
  });

  describe('rateLimit', () => {
    it('should allow requests within limit', async () => {
      const result = await rateLimit('test-user', {
        interval: 60,
        limit: 10,
      });

      expect(result.success).toBe(true);
      expect(result.limit).toBe(10);
      expect(result.remaining).toBeGreaterThanOrEqual(0);
    });
  });
});

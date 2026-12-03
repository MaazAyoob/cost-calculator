// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { PassThrough } from 'node:stream';
import { EventEmitter } from 'node:events';
import fs from 'node:fs';
import path from 'node:path';
import jwt from 'jsonwebtoken';
import app from '../../../server/src/index';
import { ENV } from '../../../server/src/config/env';

const adminToken = jwt.sign(
  { userId: 'admin_audit_01', email: 'admin@hutty.in', role: 'ADMIN' },
  ENV.JWT_SECRET,
  { expiresIn: '1h' }
);

const customerToken = jwt.sign(
  { userId: 'cust_audit_01', email: 'customer@hutty.in', role: 'CUSTOMER' },
  ENV.JWT_SECRET,
  { expiresIn: '1h' }
);

async function apiRequest(
  method: string,
  urlPath: string,
  options?: { token?: string; body?: any }
): Promise<{ status: number; json: any; text: string }> {
  return new Promise((resolve, reject) => {
    const headers: Record<string, string> = { host: 'hutty.in' };
    if (options?.token) headers.authorization = `Bearer ${options.token}`;
    if (options?.body !== undefined) headers['content-type'] = 'application/json';

    const req: any = new PassThrough();
    req.method = method;
    req.url = urlPath;
    req.originalUrl = urlPath;
    req.headers = headers;
    req.connection = { remoteAddress: '127.0.0.1' };
    req.socket = { remoteAddress: '127.0.0.1' };
    req.protocol = 'https';
    req.get = (name: string) => headers[name.toLowerCase()];
    req.body = options?.body !== undefined ? options.body : {};
    req._body = true;

    const chunks: Buffer[] = [];
    const resHeaders: Record<string, any> = {};
    const res: any = new EventEmitter();
    res.statusCode = 200;
    res.headersSent = false;
    res.locals = {};
    res.setHeader = (k: string, v: any) => { resHeaders[k.toLowerCase()] = v; };
    res.getHeader = (k: string) => resHeaders[k.toLowerCase()];
    res.removeHeader = (k: string) => { delete resHeaders[k.toLowerCase()]; };
    res.writeHead = (code: number, hdrs?: Record<string, any>) => {
      res.statusCode = code;
      if (hdrs) Object.entries(hdrs).forEach(([k, v]) => { resHeaders[k.toLowerCase()] = v; });
      return res;
    };
    res.write = (chunk: any) => {
      if (chunk != null) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
      return true;
    };
    res.end = (chunk?: any) => {
      if (chunk != null) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
      res.headersSent = true;
      const text = Buffer.concat(chunks).toString('utf8');
      let json: any = null;
      try { json = JSON.parse(text); } catch { json = null; }
      res.emit('finish');
      resolve({ status: res.statusCode, json, text });
    };
    res.status = (code: number) => { res.statusCode = code; return res; };
    res.type = (ct: string) => { res.setHeader('Content-Type', ct); return res; };
    res.json = (payload: any) => {
      if (!res.getHeader('content-type')) res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify(payload));
    };
    res.send = (payload: any) =>
      typeof payload === 'object' && !Buffer.isBuffer(payload) ? res.json(payload) : res.end(payload);

    (app as any)(req, res, (err: any) => (err ? reject(err) : resolve({ status: 404, json: null, text: 'Not Found' })));
  });
}

describe('HUTTY 3.3 — Admin Panel Audit, Cleanup & Optimization Verification', () => {
  it('1. Admin analytics returns genuine 0 empty metrics without fabricating synthetic 45 sessions and tracks 5-step funnel', async () => {
    const emptyRes = await apiRequest('GET', '/api/v1/admin/analytics', { token: adminToken });
    expect(emptyRes.status).toBe(200);
    expect(emptyRes.json.metrics.totalSessions).toBe(0);
    expect(emptyRes.json.metrics.avgCost).toBe(0);
    expect(emptyRes.json.metrics.avgDurationSec).toBe(0);
    expect(emptyRes.json.metrics.funnelSteps).toHaveLength(5);
    expect(emptyRes.json.metrics.funnelSteps[0].name).toBe('Step 1: Plot & Open Space');
    expect(emptyRes.json.metrics.funnelSteps[4].name).toBe('Step 5: Estimate & Unlock');

    // Record real calculator session events
    await apiRequest('POST', '/api/v1/admin/analytics/event', {
      body: {
        eventName: 'calculator_start',
        sessionId: 'sess_real_01',
        step: 1,
        stepName: 'Plot & Open Space',
        metadata: { city: 'Bangalore', device: 'mobile' },
      },
    });
    await apiRequest('POST', '/api/v1/admin/analytics/event', {
      body: {
        eventName: 'estimate_generated',
        sessionId: 'sess_real_01',
        step: 5,
        stepName: 'Your Estimate',
        estimatedCost: 4200000,
        builtUpArea: 2000,
        costPerSqFt: 2100,
        packageTier: 'PREMIUM',
        metadata: { city: 'Bangalore', device: 'mobile' },
      },
    });

    const populatedRes = await apiRequest('GET', '/api/v1/admin/analytics', { token: adminToken });
    expect(populatedRes.status).toBe(200);
    expect(populatedRes.json.metrics.totalSessions).toBe(1);
    expect(populatedRes.json.metrics.avgCost).toBe(4200000);
    expect(populatedRes.json.metrics.deviceDistribution.mobile).toBe(2);
    expect(populatedRes.json.metrics.locationCounts.Bangalore).toBe(2);
  });

  it('2. Streamlined 6-group Admin IA is wired cleanly without redundant duplicates or broken fallback links', () => {
    const adminSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/features/admin/AdminPage.tsx'),
      'utf8'
    );

    const navBlock = adminSrc.slice(
      adminSrc.indexOf('const navGroups'),
      adminSrc.indexOf('const currentGroup')
    );

    expect(navBlock).toContain("id: 'DASHBOARD'");
    expect(navBlock).toContain("id: 'CONTENT'");
    expect(navBlock).toContain("id: 'CUSTOMERS'");
    expect(navBlock).toContain("id: 'PRICING'");
    expect(navBlock).toContain("id: 'LEADS_CONSULT'");
    expect(navBlock).toContain("id: 'SYSTEM'");

    // Removed broken / duplicate entries from visible navigation
    expect(navBlock).not.toContain("'doors-windows'");
    expect(navBlock).not.toContain("'fixtures-sanitary'");
    expect(navBlock).not.toContain("'report-settings'");
    expect(navBlock).not.toContain("'quality-spec'");

    // Legacy fake numbers removed from Analytics view
    expect(adminSrc).not.toContain('14-Step Calculator Progression Funnel');
    expect(adminSrc).toContain('5-Step Customer Calculator Funnel');
    expect(adminSrc).not.toContain('analytics?.locationCounts.Bangalore || 34');
  });

  it('3. AdminOverviewSection queries genuine backend business APIs without static Version 12 placeholders', () => {
    const overviewSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/features/admin/sections/AdminOverviewSection.tsx'),
      'utf8'
    );

    expect(overviewSrc).toContain('/api/v1/admin/pricing/metrics');
    expect(overviewSrc).toContain('/api/v1/admin/pricing/purchases');
    expect(overviewSrc).toContain('/api/v1/admin/users');
    expect(overviewSrc).toContain('/api/v1/admin/consultations');
    expect(overviewSrc).toContain('/api/v1/admin/leads');
    expect(overviewSrc).toContain('fetchAdminBlogs');

    expect(overviewSrc).not.toContain('Version 12 (Production Active)');
    expect(overviewSrc).not.toContain('Today, 2:30 PM');
  });

  it('4. Fixes TradeSections GST percentage bug and hardens admin token fallback against customer tokens', () => {
    const tradeSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/features/admin/sections/TradeSections.tsx'),
      'utf8'
    );
    expect(tradeSrc).toContain("(Number(e.target.value) || 0) / 100");

    for (const relPath of [
      'src/features/admin/pricing/AdminPricingTiersSection.tsx',
      'src/features/admin/pricing/AdminPricingPurchasesSection.tsx',
      'src/features/admin/consultation/AdminConsultationsSection.tsx',
    ]) {
      const src = fs.readFileSync(path.resolve(process.cwd(), relPath), 'utf8');
      expect(src).not.toContain('hutty_customer_token');
      expect(src).toContain('import.meta.env.DEV');
    }
  });

  it('5. Core admin endpoints enforce RBAC (reject 401/403) and succeed with valid ADMIN token', async () => {
    const unauthAnalytics = await apiRequest('GET', '/api/v1/admin/analytics');
    expect(unauthAnalytics.status).toBe(401);

    const custAnalytics = await apiRequest('GET', '/api/v1/admin/analytics', { token: customerToken });
    expect(custAnalytics.status).toBe(403);

    for (const endpoint of [
      '/api/v1/admin/pricing/tiers',
      '/api/v1/admin/pricing/purchases',
      '/api/v1/admin/pricing/metrics',
      '/api/v1/admin/leads',
      '/api/v1/admin/consultations',
      '/api/v1/admin/users',
      '/api/v1/admin/blogs',
      '/api/v1/admin/rates/overrides',
    ]) {
      const res = await apiRequest('GET', endpoint, { token: adminToken });
      // Note: rates/overrides is publicly readable; all admin endpoints accept admin token cleanly
      expect(res.status).toBe(200);
    }
  });
});

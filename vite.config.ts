import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

import fs from 'fs';
import http from 'http';

// Helper plugin to mock/handle API requests in dev mode when backend port 4000 is not running
function viteDevApiPlugin() {
  const users: Record<string, any> = {
    'demo@hutty.in': {
      id: 'usr_demo_001',
      name: 'Priya Sharma',
      email: 'demo@hutty.in',
      phone: '+91 98765 43210',
      role: 'CUSTOMER',
      createdAt: new Date().toISOString(),
    },
  };

  const projects: Record<string, any> = {
    'proj_demo_001': {
      id: 'proj_demo_001',
      name: 'Koramangala 3BHK Duplex',
      ownerId: 'usr_demo_001',
      city: 'Bangalore',
      authority: 'BBMP/BDA',
      status: 'SAVED',
      configuration: {
        plotLength: 30,
        plotWidth: 40,
        floors: 2,
        houseType: 'Duplex',
        parkingType: 'Normal Ground',
        carCount: 1,
        bikeCount: 2,
        evCharging: true,
        liftRequired: false,
        roomsJson: {},
        qualityTier: 'Premium',
        materialBrands: {},
      },
      calculation: {
        totalBUASqFt: 2400,
        totalCostINR: 5280000,
        costPerSqFt: 2200,
        timelineMonths: 9,
      },
      createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
      updatedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    },
  };

  const orders = [
    {
      id: 'ord_demo_001',
      reference: 'HUT-ORD-2026-9021',
      type: 'PDF_ESTIMATE',
      productName: '₹99 PDF Estimate Download',
      amountINR: 99,
      status: 'PAID',
      gateway: 'RAZORPAY',
      gatewayPaymentId: 'pay_HuttySim_99_01',
      date: '12 Oct 2026',
      projectName: 'Koramangala 3BHK Duplex',
      projectId: 'proj_demo_001',
    },
  ];

  const reports = [
    {
      id: 'rep_demo_001',
      featureCode: 'PDF_ESTIMATE',
      reportTitle: '₹99 Verified PDF Cost Estimate',
      tierCode: 'BASIC_PDF',
      amountPaidINR: 99,
      projectId: 'proj_demo_001',
      projectName: 'Koramangala 3BHK Duplex',
      city: 'Bangalore',
      active: true,
      unlockedAt: '12 Oct 2026',
      downloadUrl: '#',
    },
  ];

  const consultations = [
    {
      id: 'cns_demo_001',
      publicReference: 'HUT-CNS-8812',
      topic: 'Structural & Vastu Alignment Review',
      status: 'CONFIRMED',
      preferredDate: '2026-10-22',
      preferredTime: '11:00 AM - 12:00 PM',
      confirmedDateTime: '2026-10-22T11:00:00+05:30',
      amountINR: 1499,
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      consultant: {
        name: 'Ar. Rajesh Malhotra',
        title: 'Principal Residential Architect & BBMP Specialist',
        category: 'Architectural Review',
        profileImage: '',
      },
      paymentStatus: 'PAID',
    },
  ];

  function parseJsonBody(req: any): Promise<any> {
    return new Promise((resolve) => {
      let body = '';
      req.on('data', (chunk: any) => { body += chunk; });
      req.on('end', () => {
        try {
          resolve(body ? JSON.parse(body) : {});
        } catch {
          resolve({});
        }
      });
    });
  }

  function sendJson(res: any, statusCode: number, data: any) {
    res.statusCode = statusCode;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(data));
  }

  let backendOnline: boolean | null = null;
  let lastHealthCheck = 0;

  function isBackendActive(): Promise<boolean> {
    const now = Date.now();
    if (backendOnline !== null && now - lastHealthCheck < 3000) {
      return Promise.resolve(backendOnline);
    }
    return new Promise((resolve) => {
      const req = http.get('http://127.0.0.1:4000/api/v1/health', { timeout: 800 }, (res) => {
        backendOnline = res.statusCode === 200;
        lastHealthCheck = Date.now();
        resolve(backendOnline);
      });
      req.on('error', () => {
        backendOnline = false;
        lastHealthCheck = Date.now();
        resolve(false);
      });
      req.on('timeout', () => {
        req.destroy();
        backendOnline = false;
        lastHealthCheck = Date.now();
        resolve(false);
      });
    });
  }

  return {
    name: 'vite-dev-api-mock',
    configureServer(server: any) {
      server.middlewares.use(async (req: any, res: any, next: any) => {
        const url = req.url || '';
        const method = req.method || 'GET';

        // Check if this is an API route
        if (!url.startsWith('/api/')) {
          return next();
        }

        // If backend port 4000 is active, pass-through so real PostgreSQL backend handles requests
        const isBackendUp = await isBackendActive();
        if (isBackendUp) {
          return next();
        }

        // Clean query string
        const [pathOnly] = url.split('?');

        // 1. Auth Registration
        if (pathOnly === '/api/v1/auth/register' && method === 'POST') {
          const body = await parseJsonBody(req);
          const email = (body.email || '').toLowerCase().trim();
          if (!email || !body.password) {
            return sendJson(res, 400, { success: false, error: 'Email and password are required' });
          }
          const user = {
            id: `usr_${Date.now()}`,
            name: body.name || 'Hutty Customer',
            email,
            phone: body.phone || null,
            role: 'CUSTOMER',
            createdAt: new Date().toISOString(),
          };
          users[email] = user;
          return sendJson(res, 201, {
            success: true,
            token: `dev_jwt_token_${user.id}`,
            user,
          });
        }

        // 2. Auth Login
        if (pathOnly === '/api/v1/auth/login' && method === 'POST') {
          const body = await parseJsonBody(req);
          const email = (body.email || '').toLowerCase().trim();
          let user = users[email];
          if (!user) {
            // Provision customer user seamlessly in dev
            user = {
              id: `usr_${Date.now()}`,
              name: email.split('@')[0],
              email,
              phone: null,
              role: 'CUSTOMER',
              createdAt: new Date().toISOString(),
            };
            users[email] = user;
          }
          return sendJson(res, 200, {
            success: true,
            token: `dev_jwt_token_${user.id}`,
            user,
          });
        }

        // 3. Auth Profile Me
        if (pathOnly === '/api/v1/auth/me' && method === 'GET') {
          const user = Object.values(users)[0] || {
            id: 'usr_guest',
            name: 'Hutty Homeowner',
            email: 'homeowner@hutty.in',
            role: 'CUSTOMER',
          };
          return sendJson(res, 200, { success: true, user });
        }

        // 4. Auth Profile Update
        if (pathOnly === '/api/v1/auth/profile' && method === 'PUT') {
          const body = await parseJsonBody(req);
          const currentUser = Object.values(users)[0] || { id: 'usr_1', email: 'user@hutty.in' };
          currentUser.name = body.name || currentUser.name;
          currentUser.phone = body.phone || currentUser.phone;
          return sendJson(res, 200, { success: true, user: currentUser });
        }

        // 5. Auth Password Recovery
        if (pathOnly === '/api/v1/auth/forgot-password' && method === 'POST') {
          return sendJson(res, 200, {
            success: true,
            message: 'If an account exists with this email, password recovery instructions have been sent.',
            resetToken: 'dev_reset_token_test',
          });
        }

        if (pathOnly === '/api/v1/auth/reset-password' && method === 'POST') {
          return sendJson(res, 200, {
            success: true,
            message: 'Your password has been successfully reset. You may now log in.',
          });
        }

        // 6. Projects Listing & Creation
        if (pathOnly === '/api/v1/projects') {
          if (method === 'GET') {
            return sendJson(res, 200, { success: true, data: Object.values(projects) });
          }
          if (method === 'POST') {
            const body = await parseJsonBody(req);
            const id = `proj_${Date.now()}`;
            const newProj = {
              id,
              name: body.name || 'My Home Project',
              ownerId: 'usr_current',
              city: body.city || 'Bangalore',
              authority: body.authority || 'BBMP/BDA',
              status: 'SAVED',
              configuration: body.configuration || {},
              calculation: body.calculation || {},
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            };
            projects[id] = newProj;
            return sendJson(res, 201, { success: true, data: newProj });
          }
        }

        // 7. Project Detail, Update, Delete
        const projectMatch = pathOnly.match(/^\/api\/v1\/projects\/([^/]+)$/);
        if (projectMatch) {
          const id = projectMatch[1];
          if (method === 'GET') {
            const proj = projects[id] || {
              id,
              name: 'My Home Project',
              city: 'Bangalore',
              authority: 'BBMP/BDA',
              status: 'SAVED',
              configuration: {},
              calculation: {},
              updatedAt: new Date().toISOString(),
            };
            return sendJson(res, 200, { success: true, data: proj });
          }
          if (method === 'PUT') {
            const body = await parseJsonBody(req);
            const existing = projects[id] || { id, name: body.name || 'My Home Project' };
            existing.configuration = body.configuration || existing.configuration;
            existing.calculation = body.calculation || existing.calculation;
            existing.updatedAt = new Date().toISOString();
            projects[id] = existing;
            return sendJson(res, 200, { success: true, data: existing });
          }
          if (method === 'DELETE') {
            delete projects[id];
            return sendJson(res, 200, { success: true, message: 'Project removed successfully' });
          }
        }

        // 8. Project Rename
        const renameMatch = pathOnly.match(/^\/api\/v1\/projects\/([^/]+)\/rename$/);
        if (renameMatch && method === 'PATCH') {
          const id = renameMatch[1];
          const body = await parseJsonBody(req);
          const existing = projects[id] || { id, name: 'Home Project' };
          existing.name = body.name || existing.name;
          existing.updatedAt = new Date().toISOString();
          projects[id] = existing;
          return sendJson(res, 200, { success: true, data: existing });
        }

        // 9. Customer Account Overview, Purchases, Reports, Consultations
        if (pathOnly === '/api/v1/account/overview' && method === 'GET') {
          return sendJson(res, 200, {
            success: true,
            data: {
              user: Object.values(users)[0] || { id: 'usr_1', name: 'Homeowner', email: 'user@hutty.in' },
              metrics: {
                projectsCount: Object.keys(projects).length,
                reportsCount: reports.length,
                ordersCount: orders.length,
                consultationsCount: consultations.length,
              },
            },
          });
        }

        if (pathOnly === '/api/v1/account/purchases' && method === 'GET') {
          return sendJson(res, 200, { success: true, data: orders });
        }

        if (pathOnly === '/api/v1/account/reports' && method === 'GET') {
          return sendJson(res, 200, { success: true, data: reports });
        }

        if (pathOnly === '/api/v1/account/consultations' && method === 'GET') {
          return sendJson(res, 200, { success: true, data: consultations });
        }

        // 10. Consultation Booking Creation & Payment Verification Fallback
        if (pathOnly === '/api/v1/consultations' && method === 'POST') {
          const body = await parseJsonBody(req);
          const authHeader = req.headers['authorization'];
          // Issue 1: If linking an existing saved project, authentication is strictly required
          if (body.projectId) {
            if (!authHeader) {
              return sendJson(res, 400, {
                success: false,
                error: 'Authentication required to link an existing project.',
              });
            }
          }
          const reqId = `req_${Date.now()}`;
          const orderId = `order_cf_con_${Date.now()}`;
          const bookingResp = {
            request: {
              id: reqId,
              publicReference: `HT-CON-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
              consultantId: body.consultantId || 'con_1',
              consultantNameSnapshot: 'Ar. Ramesh Nambiar',
              homeownerName: body.homeownerName,
              homeownerEmail: body.homeownerEmail,
              homeownerPhone: body.homeownerPhone,
              projectLocation: body.projectLocation || 'Bangalore',
              projectType: body.projectType || 'Independent Villa',
              consultationTopic: body.consultationTopic || 'Plan & Layout Review',
              preferredDate: body.preferredDate,
              preferredTime: body.preferredTime,
              projectId: body.projectId || null,
              projectSnapshot: body.projectSnapshot || null,
              status: 'AWAITING_REVIEW',
              amountMinorUnits: 149900,
              amountINR: 1499,
              currency: 'INR',
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
            payment: {
              id: `pay_${Date.now()}`,
              consultationRequestId: reqId,
              gateway: 'CASHFREE',
              gatewayOrderId: orderId,
              amountMinorUnits: 149900,
              amountINR: 1499,
              currency: 'INR',
              status: 'PENDING',
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
            cashfreeOptions: {
              orderId,
              paymentSessionId: `session_cf_sandbox_${Date.now()}`,
              payment_session_id: `session_cf_sandbox_${Date.now()}`,
              amount: 1499,
              amountMinorUnits: 149900,
              currency: 'INR',
              gateway: 'CASHFREE',
              environment: 'TEST',
            },
            razorpayOptions: {
              orderId,
              amount: 149900,
              currency: 'INR',
              keyId: 'mock_key',
              name: 'Hutty Consultation',
              description: 'Expert Review',
              prefill: {
                name: body.homeownerName,
                email: body.homeownerEmail,
                contact: body.homeownerPhone,
              },
            },
          };
          return sendJson(res, 201, { success: true, data: bookingResp });
        }

        const verifyMatch = pathOnly.match(/^\/api\/v1\/consultations\/([^/]+)\/verify-payment$/);
        if (verifyMatch && method === 'POST') {
          const id = verifyMatch[1];
          const body = await parseJsonBody(req);
          const isPending = body.gatewayPaymentId?.startsWith('cf_chk_pending');
          if (isPending) {
            return sendJson(res, 200, {
              success: true,
              isPending: true,
              message: 'Payment is awaiting confirmation. Complete payment in Cashfree or check your payment status.',
              data: {
                request: { id, status: 'AWAITING_REVIEW', publicReference: 'HT-CON-TEST' },
                payment: { id: 'pay_1', status: 'PENDING' },
                paymentStatus: 'PENDING',
                statusText: 'Payment Awaiting Confirmation',
              },
            });
          }
          return sendJson(res, 200, {
            success: true,
            isPending: false,
            message: 'Payment verified successfully. Your consultation request is now awaiting admin review.',
            data: {
              request: {
                id,
                publicReference: `HT-CON-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
                status: 'AWAITING_REVIEW',
                consultantNameSnapshot: 'Ar. Ramesh Nambiar',
                homeownerName: 'Aarav Patel',
                amountINR: 1499,
              },
              payment: { id: `pay_${Date.now()}`, status: 'PAID', gatewayPaymentId: body.gatewayPaymentId },
              paymentStatus: 'PAID',
              statusText: 'Paid — Awaiting Admin Review',
            },
          });
        }

        // Local dev analytics & offline rate/config stubs when separate Express server (port 4000) is offline
        if (pathOnly.startsWith('/api/v1/admin/analytics')) {
          return sendJson(res, 200, { ok: true });
        }
        if (pathOnly === '/api/v1/admin/rates/overrides' && method === 'GET') {
          return sendJson(res, 200, { success: true, overrides: [], data: [] });
        }
        if (pathOnly === '/api/v1/admin/config' && method === 'GET') {
          return sendJson(res, 200, { success: true, config: null, data: null });
        }
        if (pathOnly === '/api/v1/config/active' && method === 'GET') {
          return sendJson(res, 503, {
            success: false,
            offline: true,
            message: 'Backend offline — using approved static baseline',
          });
        }
        if (pathOnly.startsWith('/api/v1/blogs') && method === 'GET') {
          // Offline read-only editorial fallback when Express server (port 4000) is not running
          const devPosts = [
            {
              id: 'blog-seed-bbmp-setbacks',
              title: 'Understanding BBMP & BDA Setback Rules Before You Plan a 30×40 Home',
              slug: 'understanding-bbmp-bda-setback-rules-30x40-home',
              excerpt:
                'How mandatory front, rear, and side margins shape your ground coverage, stilt parking options, and net carpet area on standard Indian residential plots.',
              contentHtml:
                '<h2>Why Setbacks Matter More Than Plot Area</h2><p>On a typical 30\' × 40\' residential plot, municipal building bye-laws require open space along the front road, rear boundary, and side margins.</p>',
              featuredImageUrl: '/images/blog-setbacks.svg',
              category: 'Site & Bye-Laws',
              author: 'Hutty Engineering Desk',
              seoTitle: 'BBMP & BDA Setback Rules for 30×40 Plots | Hutty Guides',
              metaDescription: 'Learn how BBMP and BDA setback rules impact ground coverage.',
              status: 'PUBLISHED',
              publishedAt: '2026-11-18T09:30:00.000Z',
              createdAt: '2026-11-18T09:00:00.000Z',
              updatedAt: '2026-11-18T09:30:00.000Z',
            },
            {
              id: 'blog-seed-fe550d-steel',
              title: 'Fe-550D TMT Steel vs Standard Grades: Budgeting Structure Without Over-Designing',
              slug: 'fe550d-tmt-steel-vs-standard-grades-home-structure',
              excerpt:
                'A clear breakdown of steel tonnage per sq.ft., ductility ratios in IS-456:2000 residential frames, and how bar diameter scheduling saves lakhs cleanly.',
              contentHtml:
                '<h2>What the "D" in Fe-550D Actually Guarantees</h2><p>Typical residential G+1 to G+3 homes consume 3.5 to 4.2 kg of TMT steel per sq.ft. of built-up area.</p>',
              featuredImageUrl: '/images/blog-steel.svg',
              category: 'Structural Engineering',
              author: 'Ar. Ramesh Nambiar',
              seoTitle: 'Fe-550D TMT Steel Guide | Hutty',
              metaDescription: 'Understand TMT steel grades and residential kg/sq.ft. consumption.',
              status: 'PUBLISHED',
              publishedAt: '2026-11-10T11:00:00.000Z',
              createdAt: '2026-11-10T10:15:00.000Z',
              updatedAt: '2026-11-10T11:00:00.000Z',
            },
            {
              id: 'blog-seed-spec-tiers',
              title: 'Essential vs Premium vs Luxury Finishes: Where Home Budgets Actually Diverge',
              slug: 'essential-vs-premium-vs-luxury-construction-finishes',
              excerpt:
                'Why structural RCC costs remain largely fixed across tiers while flooring, joinery, glazing, and sanitary hardware drive a ₹500–₹900/sq.ft. spread.',
              contentHtml:
                '<h2>Where Tiers Legitimately Separate</h2><p>Surface finishes, window glazing, and plumbing fittings differentiate contractor turnkey quotes cleanly.</p>',
              featuredImageUrl: '/images/blog-specs.svg',
              category: 'Cost Planning',
              author: 'Hutty Cost Research Team',
              seoTitle: 'Essential vs Premium vs Luxury Home Costs | Hutty',
              metaDescription: 'Compare Essential, Premium, and Luxury construction specifications.',
              status: 'PUBLISHED',
              publishedAt: '2026-11-02T08:45:00.000Z',
              createdAt: '2026-11-02T08:00:00.000Z',
              updatedAt: '2026-11-02T08:45:00.000Z',
            },
          ];

          if (pathOnly === '/api/v1/blogs') {
            const queryObj = Object.fromEntries(new URL(`http://localhost${url}`).searchParams.entries());
            const cat = queryObj.category?.trim();
            const q = queryObj.search?.trim().toLowerCase();
            let filtered = devPosts;
            if (cat && cat.toUpperCase() !== 'ALL') {
              filtered = filtered.filter((p) => p.category.toLowerCase() === cat.toLowerCase());
            }
            if (q) {
              filtered = filtered.filter(
                (p) => p.title.toLowerCase().includes(q) || p.excerpt.toLowerCase().includes(q)
              );
            }
            return sendJson(res, 200, {
              success: true,
              data: {
                posts: filtered,
                featuredPost: devPosts[0],
                categories: Array.from(new Set(devPosts.map((p) => p.category))).sort(),
                pagination: { total: filtered.length, page: 1, limit: 9, totalPages: 1 },
              },
            });
          }

          const slugMatch = pathOnly.replace(/^\/api\/v1\/blogs\//, '');
          const found = devPosts.find((p) => p.slug === slugMatch);
          if (!found) {
            return sendJson(res, 404, { success: false, error: 'Blog article not found' });
          }
          return sendJson(res, 200, {
            success: true,
            data: {
              post: found,
              relatedPosts: devPosts.filter((p) => p.slug !== slugMatch),
            },
          });
        }

        // Default pass-through to proxy for other routes
        next();
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), viteDevApiPlugin()],
  envPrefix: ['VITE_', 'DEVELOPMENT_'],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
    open: true,
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
      '/uploads': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
      '/sitemap.xml': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
    chunkSizeWarningLimit: 800,
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-state': ['zustand', '@tanstack/react-query'],
          'vendor-animation': ['framer-motion', 'gsap'],
          'vendor-icons': ['lucide-react'],
          'vendor-charts': ['recharts'],
          'vendor-3d': ['three'],
          'vendor-pdf': ['@react-pdf/renderer'],
        },
      },
    },
  },
});


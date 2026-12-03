import { Router, Request, Response } from 'express';
import authRoutes from './auth.routes';
import downloadRoutes from './download.routes';
import adminRoutes from './admin.routes';
import ratesRoutes from './rates.routes';
import configRoutes from './config.routes';
import { catalogPublicRouter } from './catalog.routes';
import {
  consultationPublicRouter,
  consultationCustomerRouter,
  consultationAdminRouter,
} from './consultation.routes';
import {
  pricingPublicRouter,
  pricingAdminRouter,
} from './pricing.routes';

const router = Router();

import { cashfreeRouter } from './cashfree.routes';
import projectRoutes from './project.routes';
import customerAccountRoutes from './customerAccount.routes';

import otpRoutes from './otp.routes';
import leadsRoutes from './leads.routes';
import { blogPublicRouter, blogAdminRouter } from './blog.routes';

router.use('/auth', authRoutes);
router.use('/otp', otpRoutes);
router.use('/account', customerAccountRoutes);
router.use('/download', downloadRoutes);
router.use('/admin', adminRoutes);
router.use('/admin', consultationAdminRouter);
router.use('/admin/pricing', pricingAdminRouter);
router.use('/admin/leads', leadsRoutes);
router.use('/admin/blogs', blogAdminRouter);
router.use('/rates', ratesRoutes);
router.use('/config', configRoutes);
router.use('/catalog', catalogPublicRouter);
router.use('/', consultationPublicRouter);
router.use('/consultations', consultationCustomerRouter);
router.use('/pricing', pricingPublicRouter);
router.use('/blogs', blogPublicRouter);
router.use('/cashfree', cashfreeRouter);
router.use('/projects', projectRoutes);

import { pricingService } from '../services/pricing.service';

// Health check
router.get('/health', (_req: Request, res: Response) => {
  const persistence = pricingService.getPersistenceStatus();
  res.json({
    status: 'online',
    platform: 'Cost Calculator API Engine v1.0.0',
    database: persistence,
    timestamp: new Date().toISOString(),
  });
});

export default router;

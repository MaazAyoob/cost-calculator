import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useEntitlementStore } from '../../store/useEntitlementStore';
import { usePricingStore } from '../../store/usePricingStore';
import { useReportStore } from '../../store/useReportStore';
import { useCalculationStore } from '../../store/useCalculationStore';
import { useWizardStore } from '../../store/useWizardStore';
import { generateAndDownloadDetailedReportPdf, viewDetailedReportPdfInNewTab } from '../../features/report/pdfService';
import { isDevPdfTestingEnabled } from '../../config/devTesting';
import { X, Check, Lock, Download, ShieldCheck, FileText, ArrowRight, Loader2, Sparkles } from 'lucide-react';
import { PricingTierCode } from '../../types/pricing';
import { modalScaleVariant, backdropFadeVariant } from '../../animations/variants';
import { persistProject, getCachedProjectId, setCachedProjectId } from '../../services/projectApi';
import { useCustomerAuthStore } from '../../store/useCustomerAuthStore';
import { normalizeIndianPhoneNumber } from '../../utils/phone';
import { analytics } from '../../utils/analytics';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  initialTierCode?: PricingTierCode;
}

export const UnlockReportModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onSuccess,
  initialTierCode = 'DETAILED_ESTIMATE_499',
}) => {
  const { grantReportAccess } = useEntitlementStore();
  const {
    initiatePurchase,
    confirmPurchasePayment,
    verifyCashfreePayment,
    failPurchasePayment,
    grantEntitlementsDirectly,
  } = usePricingStore();
  const { result } = useCalculationStore();
  const { specificationTier } = useWizardStore();
  const { preparedFor, saveLeadInfo } = useReportStore();

  const [selectedTier, setSelectedTier] = useState<PricingTierCode>(initialTierCode);
  const [name, setName] = useState(preparedFor || '');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'netbanking'>('upi');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [completedOrderRef, setCompletedOrderRef] = useState<string>('');
  const [isDevGenerating, setIsDevGenerating] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const projectId = result.report?.projectId || 'HUTTY-PROJ-01';

  const handleDevViewPdf = async () => {
    if (!isDevPdfTestingEnabled()) return;
    setIsDevGenerating(true);
    try {
      await viewDetailedReportPdfInNewTab({
        data: result,
        projectName: `${result.input?.houseType || 'Residential'} Construction Dossier`,
        preparedFor: name || preparedFor || 'Developer Testing',
        specificationTier: specificationTier || 'Premium',
      });
    } catch (err) {
      console.error('Dev PDF preview error:', err);
    } finally {
      setIsDevGenerating(false);
    }
  };

  const handleDevDownloadPdf = async () => {
    if (!isDevPdfTestingEnabled()) return;
    setIsDevGenerating(true);
    try {
      await generateAndDownloadDetailedReportPdf({
        data: result,
        projectName: `${result.input?.houseType || 'Residential'} Construction Dossier`,
        preparedFor: name || preparedFor || 'Developer Testing',
        specificationTier: specificationTier || 'Premium',
      });
    } catch (err) {
      console.error('Dev PDF download error:', err);
    } finally {
      setIsDevGenerating(false);
    }
  };

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setIsProcessing(true);

    const authState = useCustomerAuthStore.getState();
    const authUser = authState.user;
    const leadName = (name.trim() || authUser?.name || 'Valued Homeowner').trim();
    const leadPhone = (phone.trim() || authUser?.phone || '').trim();
    const leadEmail = (email.trim() || authUser?.email || 'client@hutty.in').trim().toLowerCase();

    const phoneNorm = normalizeIndianPhoneNumber(leadPhone);
    if (!phoneNorm.isValid) {
      setIsProcessing(false);
      setFormError(phoneNorm.error || 'Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    // Persist local lead details
    saveLeadInfo({
      name: leadName,
      phone: phoneNorm.domestic,
      email: leadEmail,
    });

    try {
      // Ensure project is persisted in PostgreSQL
      let effectiveProjectId = getCachedProjectId();
      if (!effectiveProjectId) {
        try {
          const wizard = useWizardStore.getState();
          const persisted = await persistProject({
            name: `${result.input?.houseType || wizard.houseType || 'Residential'} Construction Dossier`,
            leadName,
            leadEmail,
            leadPhone: phoneNorm.domestic,
            city: wizard.city || 'Bangalore',
            authority: wizard.authority || 'BBMP/BDA',
            configuration: {
              plotLength: wizard.plotLength,
              plotWidth: wizard.plotWidth,
              houseType: result.input?.houseType || wizard.houseType || 'Duplex',
              floors: wizard.floors || 2,
              parkingType: wizard.parkingType || 'Normal Ground',
              rooms: wizard.rooms || {},
              qualityTier: wizard.qualityTier || specificationTier || 'Premium',
              materialBrands: wizard.materialBrands || {},
            },
            calculation: {
              totalBUASqFt: result.area?.totalBUASqFt,
              totalCostINR: result.budget?.totalProjectCost,
              costPerSqFt: result.budget?.costPerSqFt,
              steelTonnes: result.quantities?.steelTonnes || 0,
              cementBags: result.quantities?.cementBags || 0,
              concreteCuM: result.quantities?.totalStructuralConcreteCuM || result.quantities?.approxConcreteCuM || 0,
              timelineMonths: result.timeline?.totalMonths || 12,
              budgetBreakdown: result.budget || {},
              quantitiesJson: result.quantities || {},
            },
          });
          effectiveProjectId = persisted.id;
          setCachedProjectId(persisted.id);
        } catch (persistErr: any) {
          setIsProcessing(false);
          const raw = persistErr?.message || '';
          if (raw.includes('401') || raw.includes('auth') || raw.includes('token') || raw.includes('login')) {
            setFormError('Please sign in or create an account to save your project and complete purchase.');
          } else {
            setFormError('Unable to save your project before checkout. Please retry.');
          }
          return;
        }
      }

      // Initiate checkout via server API (server authoritatively resolves ₹499 or ₹1,499)
      const { purchase, requiresPayment, gatewayOrder } = await initiatePurchase({
        tierCode: selectedTier,
        leadName,
        leadPhone,
        leadEmail,
        projectId: effectiveProjectId || projectId,
        projectSnapshot: {
          buaSqFt: result.area?.totalBUASqFt,
          totalCostINR: result.budget?.totalProjectCost,
          houseType: result.input?.houseType,
          city: useWizardStore.getState().city || 'Bangalore',
          authority: useWizardStore.getState().authority || 'BBMP/BDA',
          floors: useWizardStore.getState().floors || 2,
          qualityTier: specificationTier || 'Premium',
        },
        testBypassPayment: false, // Enforce verified checkout
      });

      const targetProjectId = purchase.projectId || effectiveProjectId || projectId;
      const checkoutAmountINR = Math.round((gatewayOrder?.amountMinorUnits || 19900) / 100);

      if (requiresPayment && gatewayOrder) {
        analytics.trackCheckoutStarted(
          selectedTier,
          checkoutAmountINR,
          gatewayOrder.gateway || 'CASHFREE'
        );
      }

      // 1. Cashfree Sandbox / Live Gateway Integration
      if (requiresPayment && gatewayOrder?.gateway === 'CASHFREE') {
        const paymentSessionId = gatewayOrder.paymentSessionId || (gatewayOrder as any).payment_session_id;

        if (!paymentSessionId || paymentSessionId.startsWith('session_sandbox_') || paymentSessionId.includes('mock')) {
          setIsProcessing(false);
          setFormError('Payment gateway session could not be established. Please retry or contact support.');
          return;
        }

        try {
          if (!(window as any).Cashfree) {
            await new Promise((resolve, reject) => {
              const script = document.createElement('script');
              script.src = 'https://sdk.cashfree.com/js/v3/cashfree.js';
              script.async = true;
              script.onload = () => resolve(true);
              script.onerror = () => reject(new Error('Failed to load Cashfree checkout script'));
              document.head.appendChild(script);
            });
          }

          const mode =
            gatewayOrder.environment === 'PROD' || gatewayOrder.environment === 'PRODUCTION'
              ? 'production'
              : 'sandbox';
          const cashfree = (window as any).Cashfree({ mode });

          cashfree
            .checkout({
              paymentSessionId,
              redirectTarget: '_modal',
            })
            .then(async (cfResult: any) => {
              if (cfResult?.error) {
                setIsProcessing(false);
                setFormError(cfResult.error.message || 'Payment cancelled');
                failPurchasePayment(purchase.id, cfResult.error.message);
                analytics.trackPaymentFailed(selectedTier, cfResult.error.message || 'Payment cancelled', 'USER_CANCELLED', 'CASHFREE');
                return;
              }
              try {
                await verifyCashfreePayment(purchase.id, gatewayOrder.orderId);
                analytics.trackPaymentSuccess(selectedTier, gatewayOrder.orderId, checkoutAmountINR, 'CASHFREE');
                setCompletedOrderRef(purchase.publicReference);
                grantReportAccess(targetProjectId, purchase.publicReference);
                grantEntitlementsDirectly(selectedTier, targetProjectId, leadEmail, purchase.publicReference);
                if (projectId && projectId !== targetProjectId) {
                  grantReportAccess(projectId, purchase.publicReference);
                  grantEntitlementsDirectly(selectedTier, projectId, leadEmail, purchase.publicReference);
                }

                try {
                  await generateAndDownloadDetailedReportPdf({
                    data: result,
                    projectName: `${result.input?.houseType || 'Residential'} Construction Dossier`,
                    preparedFor: leadName,
                    specificationTier: specificationTier || 'Premium',
                  });
                } catch (pdfErr) {
                  console.warn('PDF auto-download notification:', pdfErr);
                }

                setIsProcessing(false);
                setIsCompleted(true);
                if (onSuccess) onSuccess();
              } catch (verErr: any) {
                setIsProcessing(false);
                setFormError(verErr.message || 'Cashfree payment verification failed. Please contact support.');
                analytics.trackPaymentFailed(selectedTier, verErr.message || 'Verification failed', 'VERIFICATION_FAILED', 'CASHFREE');
              }
            });
          return;
        } catch (cfErr: any) {
          setIsProcessing(false);
          setFormError(cfErr.message || 'Cashfree checkout failed to initialize.');
          return;
        }
      }

      const hasRazorpay = typeof (window as any).Razorpay !== 'undefined';

      if (requiresPayment && hasRazorpay && gatewayOrder?.keyId && !gatewayOrder.keyId.includes('placeholder')) {
        // Real Razorpay gateway checkout
        const rzp = new (window as any).Razorpay({
          key: gatewayOrder.keyId,
          amount: gatewayOrder.amountMinorUnits,
          currency: gatewayOrder.currency,
          name: 'Hutty Pre-Construction Platform',
          description: 'Complete Construction Planning & Estimation Report',
          order_id: gatewayOrder.orderId,
          prefill: {
            name: leadName,
            email: leadEmail,
            contact: leadPhone,
          },
          theme: { color: '#1B3D34' },
          handler: async (response: any) => {
            try {
              await confirmPurchasePayment(
                purchase.id,
                response.razorpay_payment_id,
                response.razorpay_order_id,
                response.razorpay_signature
              );
              analytics.trackPaymentSuccess(
                selectedTier,
                response.razorpay_order_id || gatewayOrder.orderId,
                checkoutAmountINR,
                'RAZORPAY'
              );
              setCompletedOrderRef(purchase.publicReference);
              grantReportAccess(targetProjectId, purchase.publicReference);
              grantEntitlementsDirectly(selectedTier, targetProjectId, leadEmail, purchase.publicReference);
              if (projectId && projectId !== targetProjectId) {
                grantReportAccess(projectId, purchase.publicReference);
                grantEntitlementsDirectly(selectedTier, projectId, leadEmail, purchase.publicReference);
              }

              try {
                await generateAndDownloadDetailedReportPdf({
                  data: result,
                  projectName: `${result.input?.houseType || 'Residential'} Construction Dossier`,
                  preparedFor: leadName,
                  specificationTier: specificationTier || 'Premium',
                });
              } catch (pdfErr) {
                console.warn('PDF auto-download notification:', pdfErr);
              }

              setIsProcessing(false);
              setIsCompleted(true);
              if (onSuccess) onSuccess();
            } catch (verErr: any) {
              setIsProcessing(false);
              setFormError(verErr.message || 'Payment verification failed. Please contact support.');
            }
          },
          modal: {
            ondismiss: () => {
              setIsProcessing(false);
              setFormError('Payment was cancelled. You can retry whenever you are ready.');
            },
          },
        });
        rzp.open();
        return;
      }

      if (requiresPayment) {
        setIsProcessing(false);
        setFormError('Payment gateway could not be loaded. Please check your internet connection or try again.');
        return;
      }

      setCompletedOrderRef(purchase.publicReference);
      grantReportAccess(targetProjectId, purchase.publicReference);
      grantEntitlementsDirectly(selectedTier, targetProjectId, leadEmail, purchase.publicReference);
      if (projectId && projectId !== targetProjectId) {
        grantReportAccess(projectId, purchase.publicReference);
        grantEntitlementsDirectly(selectedTier, projectId, leadEmail, purchase.publicReference);
      }

      try {
        await generateAndDownloadDetailedReportPdf({
          data: result,
          projectName: `${result.input?.houseType || 'Residential'} Construction Dossier`,
          preparedFor: leadName,
          specificationTier: specificationTier || 'Premium',
        });
      } catch (pdfErr) {
        console.warn('PDF auto-download notification:', pdfErr);
      }

      setIsProcessing(false);
      setIsCompleted(true);
      if (onSuccess) onSuccess();
    } catch (err: any) {
      console.error('Checkout error:', err);
      // Strictly enforce access control: NEVER grant free entitlement on error
      setIsProcessing(false);
      const raw = err?.message || '';
      if (
        raw.includes('Foreign key constraint') ||
        raw.includes('DURABLE_STORAGE_WRITE_FAILED') ||
        raw.includes('Prisma') ||
        raw.includes('Project_ownerId_fkey')
      ) {
        setFormError('Unable to persist project ownership. Please ensure you are logged in and retry.');
      } else {
        setFormError(raw || 'Payment processing failed. Please check your network or retry.');
      }
    }
  };

  const selectedTierPriceDisplay = '₹199';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="unlock-report-portal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="unlock-report-title"
        >
          {/* Backdrop */}
          <div
            onClick={onClose}
            className="fixed inset-0 bg-[#183B32]/45 backdrop-blur-xs"
            aria-hidden="true"
          />

          <motion.div
            variants={modalScaleVariant}
            initial="initial"
            animate="animate"
            exit="exit"
            className="relative z-10 bg-white rounded-2xl border border-[#E5E7EB] max-w-lg w-full p-4 sm:p-7 space-y-5 sm:space-y-6 shadow-2xl text-left max-h-[90vh] overflow-y-auto"
          >
        
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 p-1.5 rounded-lg text-[#66716B] hover:text-[#183B32] hover:bg-[rgba(24,59,50,0.05)] cursor-pointer transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {!isCompleted ? (
          <>
            {/* Modal Header */}
            <div className="space-y-1.5 pr-6">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#C66B4E] bg-[#FDF0EB] px-2.5 py-0.5 rounded-full border border-[#E8C5B8]">
                  HUTTY &bull; COMPLETE REPORT
                </span>
              </div>
              <h2 id="unlock-report-title" className="text-xl sm:text-2xl font-extrabold text-[#18211E] font-heading tracking-tight">
                Unlock Complete Construction Report
              </h2>
              <p className="text-xs text-[#66716B]">
                Get the complete list of work, exact materials needed, estimated costs, and your downloadable PDF.
              </p>
            </div>

            {/* Single Locked Report Product Banner */}
            <div className="p-4 bg-[#E8EFE9]/70 rounded-xl border border-[#B7CDBB] flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-[#66716B] uppercase tracking-wider block">One-time payment</span>
                <span className="text-2xl font-black text-[#183B32] font-mono tabular-nums">₹199</span>
                <span className="text-[10px] text-[#66716B] ml-1">all inclusive &bull; lifetime access</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-bold text-[#183B32] bg-white px-2.5 py-1 rounded-lg border border-[#B7CDBB]/70 block font-mono">
                  Instant Downloadable PDF
                </span>
                <span className="text-[9px] text-[#66716B] block mt-0.5">
                  *Consultation is a separate service
                </span>
              </div>
            </div>

            {/* Deliverables Checklist */}
            <div className="space-y-2 text-xs text-[#18211E]">
              <span className="font-bold text-[11px] uppercase tracking-wider text-[#66716B] block">
                Included in Your ₹199 Complete Construction Planning &amp; Estimation Report:
              </span>
              <div className="grid grid-cols-1 gap-2">
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#C66B4E] shrink-0 mt-0.5" />
                  <span><strong>List of Work &amp; Costs (BOQ):</strong> Detailed list of building and finishing tasks with clear market rates.</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#C66B4E] shrink-0 mt-0.5" />
                  <span><strong>Materials Needed:</strong> Exact steel tonnes, cement bags, sand volume, and blocks needed for your house.</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#C66B4E] shrink-0 mt-0.5" />
                  <span><strong>Fittings &amp; Finishes:</strong> Doors, windows, bathroom fittings, and electrical points.</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#C66B4E] shrink-0 mt-0.5" />
                  <span><strong>Cost Summary &amp; Payment Plan:</strong> Material and labour expenses with safe milestone payment stages.</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#C66B4E] shrink-0 mt-0.5" />
                  <span><strong>Plot &amp; Setback Rules:</strong> Open space required around your home and legal building area.</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#C66B4E] shrink-0 mt-0.5" />
                  <span><strong>Downloadable PDF Report:</strong> Instant downloadable complete construction planning document.</span>
                </div>
              </div>
            </div>

            {/* Checkout Form */}
            <form onSubmit={handleUnlock} className="space-y-4 pt-2 border-t border-[#E5E7EB]">
              {formError && (
                <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[#183B32] block">Your Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rahul Sharma"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E7EB] bg-[#F8F8F6] focus:bg-white focus:outline-none focus:border-[#183B32]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[#183B32] block">Phone Number</label>
                  <input
                    type="tel"
                    required
                    placeholder="10-digit mobile"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E7EB] bg-[#F8F8F6] focus:bg-white focus:outline-none focus:border-[#183B32]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#183B32] block">Email Address (for plan copy)</label>
                <input
                  type="email"
                  required
                  placeholder="rahul@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E7EB] bg-[#F8F8F6] focus:bg-white focus:outline-none focus:border-[#183B32]"
                />
              </div>

              {/* Payment Mode Selector */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-[#183B32] block">Payment Method</label>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  {[
                    { id: 'upi', label: 'UPI / QR' },
                    { id: 'card', label: 'Credit/Debit' },
                    { id: 'netbanking', label: 'Net Banking' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPaymentMethod(m.id as any)}
                      className={`py-2 px-2.5 rounded-lg border font-bold text-center transition-all cursor-pointer ${
                        paymentMethod === m.id
                          ? 'bg-[#183B32] text-white border-[#183B32]'
                          : 'bg-[#F8F8F6] text-[#66716B] border-[#E5E7EB] hover:bg-white'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={isProcessing}
                className="w-full hutty-btn-primary py-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer shadow-sm disabled:opacity-50"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-[#C66B4E]" />
                    <span>Processing Payment ({selectedTierPriceDisplay})...</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4 text-[#C66B4E]" />
                    <span>Confirm &amp; Unlock — {selectedTierPriceDisplay}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              {/* Developer Testing Mode (Explicit dev env only) */}
              {isDevPdfTestingEnabled() && (
                <div className="mt-3 p-3 bg-amber-50 border border-amber-300 rounded-xl space-y-2 text-left">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider bg-amber-200 text-amber-900 px-1.5 py-0.5 rounded">
                      DEVELOPER TESTING ONLY
                    </span>
                    <span className="text-[10px] text-amber-800 font-medium">Bypass payment for testing</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleDevViewPdf}
                      disabled={isDevGenerating}
                      className="w-full py-2 px-3 bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-bold rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <FileText className="w-3.5 h-3.5 text-amber-700" />
                      <span>{isDevGenerating ? 'Compiling...' : 'View Full PDF (Testing)'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDevDownloadPdf}
                      disabled={isDevGenerating}
                      className="w-full py-2 px-3 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5 text-white" />
                      <span>Download Full PDF (Testing)</span>
                    </button>
                  </div>
                </div>
              )}
            </form>
          </>
        ) : (
          /* Payment Success & Access State */
          <div className="text-center space-y-6 py-4">
            <div className="w-14 h-14 rounded-2xl bg-[#E8EFE9] text-[#183B32] border border-[#B7CDBB] flex items-center justify-center mx-auto">
              <ShieldCheck className="w-7 h-7 text-[#183B32]" />
            </div>

            <div className="space-y-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#183B32] bg-[#E8EFE9] px-2.5 py-1 rounded">
                PAYMENT CONFIRMED &bull; ACCESS GRANTED
              </span>
              <h2 className="text-2xl font-extrabold text-[#18211E] font-heading">
                Your Construction Report Is Ready
              </h2>
              <p className="text-xs text-[#66716B] max-w-sm mx-auto leading-relaxed">
                Order reference: <strong>{completedOrderRef}</strong>. Linked to project ID <strong>{projectId}</strong>.
              </p>
            </div>

            <div className="p-4 bg-[#F8F8F6] rounded-xl border border-[#E5E7EB] space-y-2 text-xs text-left">
              <div className="flex justify-between">
                <span className="text-[#66716B]">Recipient:</span>
                <span className="font-bold text-[#183B32]">{name || 'Valued Homeowner'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#66716B]">Amount Paid:</span>
                <span className="font-bold text-[#183B32] tabular-nums">{selectedTierPriceDisplay} (Inclusive of GST)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#66716B]">Plan:</span>
                <span className="font-bold text-[#183B32]">
                  Complete Construction Planning &amp; Estimation Report
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#66716B]">Status:</span>
                <span className="font-bold text-[#183B32]">
                  Unlocked &bull; PDF Generated
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <button
                type="button"
                onClick={async () => {
                  await generateAndDownloadDetailedReportPdf({
                    data: result,
                    projectName: `${result.input?.houseType || 'Residential'} Construction Dossier`,
                    preparedFor: name || 'Valued Homeowner',
                    specificationTier: specificationTier || 'Premium',
                  });
                }}
                className="hutty-btn-primary py-3 px-6 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4 text-[#C66B4E]" />
                <span>Download PDF Again</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="hutty-btn-secondary py-3 px-6 rounded-xl text-xs font-bold cursor-pointer"
              >
                <span>Continue to Report</span>
              </button>
            </div>
          </div>
        )}

          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

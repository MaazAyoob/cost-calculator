import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Calendar,
  Clock,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  Building,
  User,
  Phone,
  Mail,
  MapPin,
  Lock,
  RefreshCw,
  CreditCard,
  Eye,
  EyeOff,
  Loader2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Consultant, ConsultationRequest } from '../../../types/consultation';
import {
  LAUNCH_CONSULTATION_PRICE_INR,
  LAUNCH_CONSULTATION_PRICE_DISPLAY,
  LAUNCH_CONSULTATION_TOPICS,
} from '../../../config/consultation';
import { useConsultationStore } from '../../../store/useConsultationStore';
import { useSavedEstimationsStore } from '../../../store/useSavedEstimationsStore';
import { useCalculationStore } from '../../../store/useCalculationStore';
import { useWizardStore } from '../../../store/useWizardStore';
import { useCustomerAuthStore } from '../../../store/useCustomerAuthStore';
import { formatCurrency } from '../../../utils/cn';
import { modalScaleVariant, backdropFadeVariant } from '../../../animations/variants';
import { consultationAnalytics } from '../../../utils/consultationAnalytics';
import { trackGaConsultationRequested } from '../../../utils/ga4';
import { getApiUrl } from '../../../config/api';
import { normalizeIndianPhoneNumber } from '../../../utils/phone';

interface ConsultationBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  consultant: Consultant | null;
  initialTopic?: string;
}

export const ConsultationBookingModal: React.FC<ConsultationBookingModalProps> = ({
  isOpen,
  onClose,
  consultant,
  initialTopic,
}) => {
  const { submitBooking, verifyPayment, isSubmittingBooking } = useConsultationStore();
  const { savedEstimations } = useSavedEstimationsStore();
  const { result } = useCalculationStore();
  const wizard = useWizardStore();

  const {
    user,
    isAuthenticated,
    login,
    signup,
    isLoading: isAuthLoading,
    error: authStoreError,
    clearError: clearAuthError,
  } = useCustomerAuthStore();

  // Wizard Steps: 0: Sign In (when logged out), 1: Details, 2: Project Link (Optional), 3: Review & Pay, 4: Confirmed
  const [step, setStep] = useState<0 | 1 | 2 | 3 | 4>(() => (isAuthenticated ? 1 : 0));
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Integrated Sign-In / Sign-Up State (Step 0)
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPhone, setAuthPhone] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [showAuthPassword, setShowAuthPassword] = useState(false);
  const [authClientError, setAuthClientError] = useState<string | null>(null);

  // Form Fields
  const [homeownerName, setHomeownerName] = useState('');
  const [homeownerPhone, setHomeownerPhone] = useState('');
  const [homeownerEmail, setHomeownerEmail] = useState('');
  const [consultationTopic, setConsultationTopic] = useState<string>(initialTopic || LAUNCH_CONSULTATION_TOPICS[0]);
  const [projectLocation, setProjectLocation] = useState('Bangalore');
  const [projectType, setProjectType] = useState('Independent Villa / House');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState('10:00 AM - 12:00 PM');
  const [message, setMessage] = useState('');

  // Project Linking
  const [linkedProjectId, setLinkedProjectId] = useState<string | null>(null);
  const [attachedSnapshot, setAttachedSnapshot] = useState<{
    source?: string;
    houseType?: string;
    floors?: number | null;
    totalBUASqFt?: number | null;
    estimatedTotalCostINR?: number | null;
    city?: string;
  } | null>(null);
  const [linkProjectChoice, setLinkProjectChoice] = useState<'none' | 'saved' | 'current'>('none');

  // Cashfree Pending Payment State
  const [paymentPendingState, setPaymentPendingState] = useState<{
    requestId: string;
    orderId: string;
    paymentSessionId: string;
    environment?: string;
    message: string;
  } | null>(null);
  const [isCheckingPaymentStatus, setIsCheckingPaymentStatus] = useState(false);

  // Confirmation result
  const [confirmedRequest, setConfirmedRequest] = useState<ConsultationRequest | null>(null);

  const normHomeownerPhone = normalizeIndianPhoneNumber(homeownerPhone);

  const handlePhoneChange = (val: string) => {
    setHomeownerPhone(val);
    setErrorMessage(null);
  };

  // Set min date to tomorrow
  const tomorrowStr = React.useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  }, []);

  useEffect(() => {
    if (isOpen) {
      setStep(isAuthenticated ? 1 : 0);
      setErrorMessage(null);
      setAuthClientError(null);
      clearAuthError();
      setPaymentPendingState(null);
      setPreferredDate(tomorrowStr);
      if (initialTopic) setConsultationTopic(initialTopic);
      // Pre-fill from customer account if logged in and fields not yet filled
      if (user) {
        if (!homeownerName && user.name) setHomeownerName(user.name);
        if (!homeownerEmail && user.email) setHomeownerEmail(user.email);
        if (!homeownerPhone && user.phone) setHomeownerPhone(user.phone);
      }
      // Pre-fill location from consultant city or wizard
      if (wizard.city) setProjectLocation(wizard.city);
    }
  }, [isOpen, tomorrowStr, wizard.city, initialTopic, user, isAuthenticated, clearAuthError]);

  // Move from Sign-In step straight into Booking Details once signed in
  useEffect(() => {
    if (isOpen && isAuthenticated && step === 0) {
      if (user) {
        if (user.name && !homeownerName) setHomeownerName(user.name);
        if (user.email && !homeownerEmail) setHomeownerEmail(user.email);
        if (user.phone && !homeownerPhone) setHomeownerPhone(user.phone);
      }
      setAuthClientError(null);
      clearAuthError();
      setStep(1);
    }
  }, [isOpen, isAuthenticated, step, user, homeownerName, homeownerEmail, homeownerPhone, clearAuthError]);

  const handleInlineAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthClientError(null);
    clearAuthError();

    const trimmedEmail = authEmail.trim().toLowerCase();
    if (!trimmedEmail || !trimmedEmail.includes('@') || !trimmedEmail.includes('.')) {
      setAuthClientError('Please enter a valid email address.');
      return;
    }

    if (authMode === 'login') {
      if (!authPassword) {
        setAuthClientError('Please enter your password.');
        return;
      }
      const ok = await login(trimmedEmail, authPassword);
      if (ok) {
        const loggedUser = useCustomerAuthStore.getState().user;
        if (loggedUser) {
          setHomeownerName((prev) => prev || loggedUser.name || '');
          setHomeownerEmail((prev) => prev || loggedUser.email || trimmedEmail);
          setHomeownerPhone((prev) => prev || loggedUser.phone || '');
        }
        setStep(1);
      }
      return;
    }

    // Create Account path
    if (!authName.trim() || authName.trim().length < 2) {
      setAuthClientError('Please enter your full name.');
      return;
    }
    const normAuthPhone = normalizeIndianPhoneNumber(authPhone);
    if (!normAuthPhone.isValid) {
      setAuthClientError(normAuthPhone.error || 'Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (!authPassword || authPassword.length < 12) {
      setAuthClientError('Password must be at least 12 characters long.');
      return;
    }
    const ok = await signup(authName.trim(), trimmedEmail, authPassword, normAuthPhone.e164);
    if (ok) {
      setHomeownerName((prev) => prev || authName.trim());
      setHomeownerEmail((prev) => prev || trimmedEmail);
      setHomeownerPhone((prev) => prev || normAuthPhone.e164);
      setStep(1);
    }
  };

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

  // Handle Project Linking selection
  const handleSelectSavedProject = (projectId: string) => {
    if (!isAuthenticated) {
      setErrorMessage(
        'Please sign in to your Hutty customer account to link a saved project. Your consultation form entries will be saved.'
      );
      return;
    }
    setErrorMessage(null);
    setLinkedProjectId(projectId);
    setAttachedSnapshot(null);
    setLinkProjectChoice('saved');
    const selected = savedEstimations.find((e) => e.id === projectId);
    if (selected) {
      if (selected.city) setProjectLocation(selected.city);
      if (selected.wizardState?.houseType) setProjectType(selected.wizardState.houseType);
    }
  };

  const handleSelectCurrentProject = () => {
    setErrorMessage(null);
    setLinkedProjectId(null); // Snapshot does not link to a saved database project
    setAttachedSnapshot({
      source: 'calculator_snapshot',
      houseType: wizard.houseType || 'Independent Villa / House',
      totalBUASqFt: result.area?.totalBUASqFt || null,
      estimatedTotalCostINR: result.budget?.totalProjectCost || null,
      floors: wizard.floors || 2,
      city: wizard.city || projectLocation || 'Bangalore',
    });
    setLinkProjectChoice('current');
    if (wizard.city) setProjectLocation(wizard.city);
    if (wizard.houseType) setProjectType(wizard.houseType);
  };

  const handleClearProjectLink = () => {
    setErrorMessage(null);
    setLinkedProjectId(null);
    setAttachedSnapshot(null);
    setLinkProjectChoice('none');
  };

  // Form Validation for Step 1
  const validateStep1 = () => {
    if (!homeownerName.trim() || homeownerName.trim().length < 2) {
      setErrorMessage('Please enter your full name (at least 2 characters).');
      return false;
    }
    const cleanPhone = homeownerPhone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      setErrorMessage('Please enter a valid 10-digit mobile number.');
      return false;
    }
    if (!homeownerEmail.includes('@') || !homeownerEmail.includes('.')) {
      setErrorMessage('Please enter a valid email address.');
      return false;
    }
    if (!preferredDate) {
      setErrorMessage('Please select your preferred date.');
      return false;
    }
    setErrorMessage(null);
    return true;
  };

  // Proceed to Step 2
  const handleProceedToStep2 = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep1()) return;
    consultationAnalytics.track({
      eventName: 'consultation_slot_selected',
      consultantId: consultant?.id,
      slotPreference: `${preferredDate} ${preferredTime}`,
    });
    setStep(2);
  };

  // Launch Cashfree modal checkout helper
  const launchCashfreeModal = async (
    paymentSessionId: string,
    orderId: string,
    reqId: string,
    environment?: string
  ) => {
    const cleanSessionId = typeof paymentSessionId === 'string' ? paymentSessionId.trim() : '';
    if (!cleanSessionId) {
      setErrorMessage('Cashfree payment session is missing or expired. Please retry initiating your booking.');
      consultationAnalytics.track({
        eventName: 'consultation_payment_failed',
        metadata: { error: 'Empty or invalid paymentSessionId passed to launchCashfreeModal' },
      });
      return;
    }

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
      environment === 'PROD' || environment === 'PRODUCTION'
        ? 'production'
        : 'sandbox';
    const cashfree = (window as any).Cashfree({ mode });
    cashfree
      .checkout({
        paymentSessionId: cleanSessionId,
        redirectTarget: '_modal',
      })
      .then(async (result: any) => {
        if (result?.error) {
          setErrorMessage(result.error.message || 'Cashfree payment was cancelled.');
          consultationAnalytics.track({
            eventName: 'consultation_payment_failed',
            metadata: { error: result.error.message },
          });
          return;
        }
        await handleCheckPaymentStatus(reqId, orderId, cleanSessionId);
      })
      .catch((cfErr: any) => {
        const msg = cfErr?.message || 'Cashfree checkout error';
        setErrorMessage(msg);
        consultationAnalytics.track({
          eventName: 'consultation_payment_failed',
          metadata: { error: msg },
        });
      });
  };

  // Safe payment verification check: handles PAID, PENDING, and errors separately
  const handleCheckPaymentStatus = async (
    reqId: string,
    orderId: string,
    paymentSessionId: string
  ) => {
    setIsCheckingPaymentStatus(true);
    setErrorMessage(null);
    try {
      const verified: any = await verifyPayment(reqId, {
        gatewayOrderId: orderId,
        gatewayPaymentId: `cf_pay_${Date.now()}`,
      });

      if (verified?.isPending || verified?.paymentStatus === 'PENDING') {
        // Payment is awaiting confirmation: Do NOT mark as failed! Do NOT show red error!
        setPaymentPendingState({
          requestId: reqId,
          orderId,
          paymentSessionId: (paymentSessionId || '').trim(),
          message:
            verified.message ||
            'Payment is awaiting confirmation. Complete payment in Cashfree or check your payment status.',
        });
        return;
      }

      // Verified PAID
      consultationAnalytics.track({
        eventName: 'consultation_payment_succeeded',
        referenceId: verified.publicReference,
        amount: LAUNCH_CONSULTATION_PRICE_INR,
      });
      consultationAnalytics.track({
        eventName: 'consultation_booking_confirmed',
        referenceId: verified.publicReference,
      });
      setPaymentPendingState(null);
      setConfirmedRequest(verified);
      setStep(4);
    } catch (verErr: any) {
      setErrorMessage(verErr.message || 'Payment verification failed with Cashfree.');
      consultationAnalytics.track({
        eventName: 'consultation_payment_failed',
        metadata: { error: verErr.message },
      });
    } finally {
      setIsCheckingPaymentStatus(false);
    }
  };

  const handleResumePayment = async () => {
    if (!paymentPendingState) return;
    let sessionToResume = paymentPendingState.paymentSessionId?.trim();
    if (!sessionToResume && paymentPendingState.orderId) {
      try {
        const statusRes = await fetch(getApiUrl(`/api/v1/cashfree/status/${encodeURIComponent(paymentPendingState.orderId)}`));
        if (statusRes.ok) {
          const statusJson = await statusRes.json();
          const orderData = statusJson?.data?.order;
          sessionToResume = (orderData?.payment_session_id || orderData?.paymentSessionId || '').trim();
        }
      } catch (err) {
        console.warn('[Consultation] Failed to query order status to resume payment:', err);
      }
    }
    if (!sessionToResume) {
      setPaymentPendingState(null);
      setErrorMessage(
        'Previous payment session is unavailable or expired. You can now start a fresh payment attempt.'
      );
      return;
    }
    setErrorMessage(null);
    await launchCashfreeModal(
      sessionToResume,
      paymentPendingState.orderId,
      paymentPendingState.requestId,
      paymentPendingState.environment
    );
  };

  // Handle Final Payment & Request Submission
  const handleInitiatePaymentAndSubmit = async () => {
    if (!consultant) return;
    setErrorMessage(null);

    // If an order is already pending, resume payment instead of creating a duplicate order
    if (paymentPendingState) {
      await handleResumePayment();
      return;
    }

    consultationAnalytics.track({
      eventName: 'consultation_checkout_started',
      consultantId: consultant.id,
      amount: LAUNCH_CONSULTATION_PRICE_INR,
    });
    try {
      // 1. Submit booking details to backend (Strictly resolves to ₹1,499)
      const bookingData = await submitBooking({
        consultantId: consultant.id,
        homeownerName: homeownerName.trim(),
        homeownerPhone: normHomeownerPhone.isValid ? normHomeownerPhone.e164 : homeownerPhone.trim(),
        homeownerEmail: homeownerEmail.toLowerCase().trim(),
        projectId: linkProjectChoice === 'saved' ? linkedProjectId : null,
        projectSnapshot: linkProjectChoice === 'current' ? attachedSnapshot : null,
        projectLocation: projectLocation.trim(),
        projectType: projectType.trim(),
        consultationTopic,
        message: message.trim() || null,
        preferredDate,
        preferredTime,
        verificationToken: undefined,
      });

      const { request, payment, razorpayOptions, cashfreeOptions } = bookingData;
      if (request?.id) {
        trackGaConsultationRequested({
          topic: consultationTopic,
          consultantCategory: consultant.category,
        });
      }

      const isCashfree =
        payment.gateway === 'CASHFREE' ||
        cashfreeOptions?.gateway === 'CASHFREE' ||
        Boolean(cashfreeOptions?.paymentSessionId || cashfreeOptions?.payment_session_id);

      let cfSessionId = (
        cashfreeOptions?.paymentSessionId ||
        cashfreeOptions?.payment_session_id ||
        payment?.paymentSessionId ||
        (payment as any)?.payment_session_id ||
        (bookingData as any)?.paymentSessionId ||
        (bookingData as any)?.payment_session_id ||
        ''
      )
        .toString()
        .trim();

      const cfOrderId = cashfreeOptions?.orderId || payment.gatewayOrderId;
      const cfEnv =
        cashfreeOptions?.environment ||
        (payment as any)?.environment ||
        'TEST';

      // 1. Cashfree Checkout Flow
      if (isCashfree) {
        // Fallback: If session ID was omitted in the booking response (e.g. deployed backend version mismatch),
        // query Cashfree order status directly using orderId to retrieve active payment session ID
        if (!cfSessionId && cfOrderId) {
          try {
            const statusRes = await fetch(getApiUrl(`/api/v1/cashfree/status/${encodeURIComponent(cfOrderId)}`));
            if (statusRes.ok) {
              const statusJson = await statusRes.json();
              const orderData = statusJson?.data?.order;
              cfSessionId = (
                orderData?.payment_session_id ||
                orderData?.paymentSessionId ||
                ''
              ).toString().trim();
            }
          } catch (statusErr) {
            console.warn('[Consultation] Fallback order status query failed:', statusErr);
          }
        }

        if (!cfSessionId) {
          setErrorMessage('Unable to initialize Cashfree payment session. Please retry or contact support.');
          consultationAnalytics.track({
            eventName: 'consultation_payment_failed',
            metadata: { error: 'Missing Cashfree paymentSessionId in booking response and status query' },
          });
          return;
        }

        // Store pending state so user can resume without generating duplicate booking
        setPaymentPendingState({
          requestId: request.id,
          orderId: cfOrderId,
          paymentSessionId: cfSessionId,
          environment: cfEnv,
          message:
            'Payment has been initiated. Complete checkout in Cashfree or check your payment status.',
        });

        try {
          await launchCashfreeModal(
            cfSessionId,
            cfOrderId,
            request.id,
            cfEnv
          );
          return;
        } catch (cfErr: any) {
          console.warn('[Consultation] Cashfree SDK modal error:', cfErr.message);
          setErrorMessage(cfErr.message || 'Failed to open Cashfree checkout modal. Please try again.');
          return;
        }
      }

      // 2. Razorpay Checkout Flow
      // Check if Razorpay client SDK is available in the window
      const hasRazorpay = typeof (window as any).Razorpay !== 'undefined';

      if (hasRazorpay && razorpayOptions?.keyId && !razorpayOptions.keyId.includes('mock')) {
        const rzp = new (window as any).Razorpay({
          key: razorpayOptions.keyId,
          amount: razorpayOptions.amount,
          currency: razorpayOptions.currency,
          name: razorpayOptions.name,
          description: razorpayOptions.description,
          order_id: razorpayOptions.orderId,
          prefill: razorpayOptions.prefill,
          theme: { color: '#1B3D34' },
          handler: async (response: any) => {
            try {
              const verified = await verifyPayment(request.id, {
                gatewayOrderId: response.razorpay_order_id || payment.gatewayOrderId,
                gatewayPaymentId: response.razorpay_payment_id,
                gatewaySignature: response.razorpay_signature,
              });
              consultationAnalytics.track({
                eventName: 'consultation_payment_succeeded',
                referenceId: verified.publicReference,
                amount: LAUNCH_CONSULTATION_PRICE_INR,
              });
              consultationAnalytics.track({
                eventName: 'consultation_booking_confirmed',
                referenceId: verified.publicReference,
              });
              setPaymentPendingState(null);
              setConfirmedRequest(verified);
              setStep(4);
            } catch (err: any) {
              setErrorMessage(err.message || 'Payment verification failed.');
              consultationAnalytics.track({
                eventName: 'consultation_payment_failed',
                metadata: { error: err.message },
              });
            }
          },
          modal: {
            ondismiss: () => {
              setErrorMessage('Payment was cancelled. You can retry whenever ready.');
              consultationAnalytics.track({
                eventName: 'consultation_payment_failed',
                metadata: { reason: 'User dismissed modal' },
              });
            },
          },
        });
        rzp.open();
      } else {
        // Development Sandbox / Direct Verification
        // In local development or test environment, simulate the verified gateway callback with real backend signature validation
        const simulatedPaymentId = `pay_sim_${Date.now()}`;
        const verified: any = await verifyPayment(request.id, {
          gatewayOrderId: payment.gatewayOrderId,
          gatewayPaymentId: simulatedPaymentId,
        });
        if (verified?.isPending || verified?.paymentStatus === 'PENDING') {
          setPaymentPendingState({
            requestId: request.id,
            orderId: payment.gatewayOrderId,
            paymentSessionId: '',
            message:
              verified.message ||
              'Payment is awaiting confirmation. Complete payment in Cashfree or check your payment status.',
          });
          return;
        }
        consultationAnalytics.track({
          eventName: 'consultation_payment_succeeded',
          referenceId: verified.publicReference,
          amount: LAUNCH_CONSULTATION_PRICE_INR,
        });
        consultationAnalytics.track({
          eventName: 'consultation_booking_confirmed',
          referenceId: verified.publicReference,
        });
        setPaymentPendingState(null);
        setConfirmedRequest(verified);
        setStep(4);
      }
    } catch (err: any) {
      if (err.message?.includes('Authentication required')) {
        setErrorMessage(
          'Authentication required to link your saved account project. Please sign in to your Hutty account, or select "Continue without linking a project" to proceed as a standalone consultation. Your filled consultation details have been preserved.'
        );
      } else {
        setErrorMessage(err.message || 'An error occurred while booking. Please try again.');
      }
      consultationAnalytics.track({
        eventName: 'consultation_payment_failed',
        metadata: { error: err.message },
      });
    }
  };

  return (
    <AnimatePresence>
      {isOpen && consultant && (
        <motion.div
          key="consultation-booking-portal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          {/* Backdrop */}
          <div
            onClick={onClose}
            className="fixed inset-0 bg-[#1B3D34]/50 backdrop-blur-xs"
            aria-hidden="true"
          />

          <motion.div
            variants={modalScaleVariant}
            initial="initial"
            animate="animate"
            exit="exit"
            className="relative z-10 bg-white rounded-3xl p-4 sm:p-7 max-w-2xl w-full shadow-2xl border border-[#E5E7EB] my-8 text-left space-y-6 max-h-[92vh] overflow-y-auto"
          >
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-[#E5E7EB]">
          <div>
            <span className="text-[11px] font-mono font-bold uppercase tracking-[0.12em] text-[#C66B4E]">
              1-on-1 Advisory Session
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-[#18211E] mt-1 font-heading">
              {step === 4 ? 'Consultation Request Received' : `Book with ${consultant.name}`}
            </h2>
            <p className="text-xs text-[#66716B] mt-0.5">
              {consultant.title} · {consultant.category}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl hover:bg-[#F8F8F6] text-[#66716B] hover:text-[#18211E] transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Progress Indicators */}
        {step !== 4 && (
          <div className="flex items-center justify-between text-[11px] sm:text-xs font-semibold text-[#66716B] bg-[#F8F8F6] px-3 py-2.5 rounded-xl border border-[#E5E7EB] gap-2 overflow-x-auto no-scrollbar">
            {(!isAuthenticated || step === 0) && (
              <>
                <span className={`shrink-0 ${step === 0 ? 'text-[#183B32] font-bold' : ''}`}>
                  Sign In
                </span>
                <span className="shrink-0 text-[#CBD5CB]">→</span>
              </>
            )}
            <span className={`shrink-0 ${step === 1 ? 'text-[#183B32] font-bold' : ''}`}>1. Details</span>
            <span className="shrink-0 text-[#CBD5CB]">→</span>
            <span className={`shrink-0 ${step === 2 ? 'text-[#183B32] font-bold' : ''}`}>2. Project Link</span>
            <span className="shrink-0 text-[#CBD5CB]">→</span>
            <span className={`shrink-0 ${step === 3 ? 'text-[#183B32] font-bold' : ''}`}>
              3. Pay {LAUNCH_CONSULTATION_PRICE_DISPLAY}
            </span>
          </div>
        )}

        {/* Error Alert */}
        {errorMessage && (
          <div className="p-3.5 bg-red-50 text-red-800 text-xs rounded-xl border border-red-200 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorMessage(null)}
              className="min-w-[32px] min-h-[32px] text-red-500 font-bold cursor-pointer"
              aria-label="Dismiss error"
            >
              ×
            </button>
          </div>
        )}

        {/* ── STEP 0: INTEGRATED SIGN-IN / ACCOUNT CREATION (WHEN LOGGED OUT) ── */}
        {step === 0 && !isAuthenticated && (
          <div className="space-y-4">
            <div className="p-4 bg-[#F7F3EA] border border-[#E9DDC9] rounded-2xl text-xs text-[#5C6660] leading-relaxed">
              <strong className="text-[#183B32] block mb-0.5">
                Sign in to book your consultation
              </strong>
              Sign in or create an account here to keep your consultation request, project estimates, and schedule updates in one place.
            </div>

            {/* Sign In / Create Account Toggle */}
            <div className="grid grid-cols-2 p-1 bg-[#F8F8F6] border border-[#E5E7EB] rounded-xl gap-1">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setAuthClientError(null);
                  clearAuthError();
                }}
                className={`min-h-[44px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  authMode === 'login'
                    ? 'bg-[#183B32] text-white shadow-2xs'
                    : 'text-[#5C6660] hover:text-[#183B32]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('signup');
                  setAuthClientError(null);
                  clearAuthError();
                }}
                className={`min-h-[44px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  authMode === 'signup'
                    ? 'bg-[#183B32] text-white shadow-2xs'
                    : 'text-[#5C6660] hover:text-[#183B32]'
                }`}
              >
                Create Account
              </button>
            </div>

            {(authClientError || authStoreError) && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>{authClientError || authStoreError}</span>
              </div>
            )}

            <form onSubmit={handleInlineAuthSubmit} className="space-y-3.5">
              {authMode === 'signup' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="text-xs font-semibold text-[#183B32] block mb-1">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-[#66716B] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        value={authName}
                        onChange={(e) => setAuthName(e.target.value)}
                        placeholder="e.g. Rahul Sharma"
                        className="w-full min-h-[44px] pl-9 pr-3 py-2 text-xs sm:text-sm border border-[#E5E7EB] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#183B32]/20 focus:border-[#183B32]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-[#183B32] block mb-1">
                      Mobile Number <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-[#66716B] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        required
                        value={authPhone}
                        onChange={(e) => setAuthPhone(e.target.value)}
                        placeholder="10-digit mobile number"
                        className="w-full min-h-[44px] pl-9 pr-3 py-2 text-xs sm:text-sm border border-[#E5E7EB] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#183B32]/20 focus:border-[#183B32]"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label className="text-xs font-semibold text-[#183B32] block mb-1">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#66716B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full min-h-[44px] pl-9 pr-3 py-2 text-xs sm:text-sm border border-[#E5E7EB] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#183B32]/20 focus:border-[#183B32]"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-[#183B32]">
                    Password <span className="text-red-500">*</span>
                  </label>
                  {authMode === 'login' && (
                    <Link
                      to="/forgot-password"
                      onClick={onClose}
                      className="text-[11px] font-medium text-[#C66B4E] hover:text-[#183B32]"
                    >
                      Forgot password?
                    </Link>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#66716B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showAuthPassword ? 'text' : 'password'}
                    required
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder={authMode === 'signup' ? 'At least 12 characters' : 'Enter your password'}
                    className="w-full min-h-[44px] pl-9 pr-11 py-2 text-xs sm:text-sm border border-[#E5E7EB] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#183B32]/20 focus:border-[#183B32]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowAuthPassword((v) => !v)}
                    aria-label={showAuthPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center text-[#66716B] hover:text-[#183B32] cursor-pointer"
                  >
                    {showAuthPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span className="text-[11px] text-[#66716B]">
                  Flat consultation fee: <strong className="font-mono text-[#183B32]">{LAUNCH_CONSULTATION_PRICE_DISPLAY}</strong>
                </span>
                <button
                  type="submit"
                  disabled={isAuthLoading}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#183B32] hover:bg-[#245747] text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors disabled:opacity-60"
                >
                  {isAuthLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#C66B4E]" />
                      <span>{authMode === 'login' ? 'Signing In...' : 'Creating Account...'}</span>
                    </>
                  ) : (
                    <>
                      <span>{authMode === 'login' ? 'Sign In & Continue' : 'Create Account & Continue'}</span>
                      <ArrowRight className="w-4 h-4 text-[#C66B4E]" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ── STEP 1: CONSULTATION DETAILS ── */}
        {step === 1 && (
          <form onSubmit={handleProceedToStep2} className="space-y-4">
            {/* Consultant Quick Summary Bar */}
            <div className="flex items-center gap-3 p-3 bg-[#F8F8F6] rounded-xl border border-[#E5E7EB]">
              <div className="w-12 h-12 rounded-xl overflow-hidden bg-white shrink-0 border border-[#E5E7EB]">
                {consultant.profileImage ? (
                  <img src={consultant.profileImage} alt={consultant.name} className="w-full h-full object-cover object-top" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center font-bold text-[#1B3D34]">
                    {consultant.name.slice(0, 2)}
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0 text-xs">
                <span className="font-bold text-[#1B3D34] block truncate">{consultant.name}</span>
                <span className="text-[#707873] block truncate">{consultant.specializations.slice(0, 2).join(' · ')}</span>
              </div>
              <div className="text-right shrink-0">
                <span className="text-[10px] uppercase font-bold text-[#707873] block">Fixed Fee</span>
                <span className="font-mono font-bold text-sm text-[#1B3D34]">{LAUNCH_CONSULTATION_PRICE_DISPLAY}</span>
              </div>
            </div>

            {/* Required Contact Information */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="text-xs font-bold text-[#1B3D34] block mb-1">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <User className="w-3.5 h-3.5 text-[#707873] absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    value={homeownerName}
                    onChange={(e) => setHomeownerName(e.target.value)}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full pl-9 pr-3 py-2 text-xs border border-[#E5E7EB] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B3D34]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-[#1B3D34] block mb-1">
                  Mobile Number <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 text-[#707873] absolute left-3 top-3" />
                  <span className="text-[11px] font-mono font-bold text-[#52605B] absolute left-8 top-2.5 border-r border-[#E5E7EB] pr-1.5">
                    +91
                  </span>
                  <input
                    type="tel"
                    required
                    value={homeownerPhone}
                    onChange={(e) => handlePhoneChange(e.target.value)}
                    placeholder="98765 43210"
                    className="w-full pl-16 pr-3 py-2 text-xs border border-[#E5E7EB] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B3D34]"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-[#1B3D34] block mb-1">
                Email Address <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Mail className="w-3.5 h-3.5 text-[#707873] absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  value={homeownerEmail}
                  onChange={(e) => setHomeownerEmail(e.target.value)}
                  placeholder="e.g. rahul@example.com"
                  className="w-full pl-9 pr-3 py-2 text-xs border border-[#E5E7EB] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B3D34]"
                />
              </div>
              <span className="text-[10px] text-[#707873] mt-0.5 block">
                Appointment review updates and schedule links will be sent here.
              </span>
            </div>

            {/* Consultation Topic & Project Type */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="text-xs font-bold text-[#1B3D34] block mb-1">
                  Consultation Topic <span className="text-red-500">*</span>
                </label>
                <select
                  value={consultationTopic}
                  onChange={(e) => setConsultationTopic(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#E5E7EB] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B3D34] bg-white cursor-pointer"
                >
                  {LAUNCH_CONSULTATION_TOPICS.map((topic) => (
                    <option key={topic} value={topic}>
                      {topic}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-[#1B3D34] block mb-1">
                  Project Type <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={projectType}
                  onChange={(e) => setProjectType(e.target.value)}
                  placeholder="e.g. Independent Villa, Duplex, G+3"
                  className="w-full px-3 py-2 text-xs border border-[#E5E7EB] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B3D34]"
                />
              </div>
            </div>

            {/* Location & Preferred Date/Time */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="text-xs font-bold text-[#1B3D34] block mb-1">
                  Project Location <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <MapPin className="w-3.5 h-3.5 text-[#707873] absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    value={projectLocation}
                    onChange={(e) => setProjectLocation(e.target.value)}
                    placeholder="e.g. Indiranagar, Bangalore"
                    className="w-full pl-9 pr-3 py-2 text-xs border border-[#E5E7EB] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B3D34]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-[#1B3D34] block mb-1">
                  Preferred Date <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="date"
                    required
                    min={tomorrowStr}
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#E5E7EB] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B3D34] bg-white cursor-pointer"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-[#1B3D34] block mb-1">
                  Preferred Time Slot <span className="text-red-500">*</span>
                </label>
                <select
                  value={preferredTime}
                  onChange={(e) => setPreferredTime(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#E5E7EB] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B3D34] bg-white cursor-pointer"
                >
                  <option value="10:00 AM - 12:00 PM">Morning (10:00 AM – 12:00 PM)</option>
                  <option value="02:00 PM - 04:00 PM">Afternoon (02:00 PM – 04:00 PM)</option>
                  <option value="05:00 PM - 07:00 PM">Evening (05:00 PM – 07:00 PM)</option>
                </select>
              </div>
            </div>

            {/* Additional Message */}
            <div>
              <label className="text-xs font-bold text-[#1B3D34] block mb-1">
                Additional Questions / Specific Notes <span className="text-[#707873] font-normal">(Optional)</span>
              </label>
              <textarea
                rows={2}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Mention specific concerns, e.g. 'Need structural review of our 30x40 G+2 slab thickness' or 'Review contractor quotation timeline'..."
                className="w-full px-3 py-2 text-xs border border-[#E5E7EB] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B3D34] resize-none"
              />
            </div>

            {/* Bottom Actions */}
            <div className="pt-3 flex items-center justify-between gap-3">
              <span className="text-[11px] text-[#66716B]">Step 1 of 3 · 45-min session</span>
              <button
                type="submit"
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#183B32] hover:bg-[#245747] text-white text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors"
              >
                <span>Continue to Project Link</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#C66B4E]" />
              </button>
            </div>
          </form>
        )}

        {/* ── STEP 2: OPTIONAL PROJECT LINKING ── */}
        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h3 className="text-base font-bold text-[#1B3D34] font-heading">
                Link a Hutty Project <span className="text-[#707873] font-normal text-xs">(Optional)</span>
              </h3>
              <p className="text-xs text-[#707873] mt-1">
                If you have an existing cost calculation or estimation in Hutty, you can link it so the expert can review
                your area and budget summary. You can also proceed without linking any project.
              </p>
            </div>

            {/* Current Session Project Option */}
            {result.area?.totalBUASqFt && result.area.totalBUASqFt > 0 ? (
              <div
                onClick={handleSelectCurrentProject}
                className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                  linkProjectChoice === 'current'
                    ? 'border-[#1B3D34] bg-emerald-50/50 ring-1 ring-[#1B3D34]'
                    : 'border-[#E5E7EB] bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Building className="w-4 h-4 text-[#1B3D34]" />
                    <span className="text-xs font-bold text-[#1B3D34]">
                      Current Calculator Workspace ({wizard.houseType || 'Residential'})
                    </span>
                  </div>
                  {linkProjectChoice === 'current' && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                </div>
                <div className="grid grid-cols-3 gap-2 mt-2 pt-2 border-t border-[#E5E7EB]/70 text-xs">
                  <div>
                    <span className="text-[10px] text-[#707873] block">Built-Up Area</span>
                    <strong className="text-[#1B3D34]">{result.area.totalBUASqFt} sq.ft</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#707873] block">Estimated Cost</span>
                    <strong className="text-[#1B3D34] font-mono">{formatCurrency(result.budget.totalProjectCost || 0)}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#707873] block">Floors</span>
                    <strong className="text-[#1B3D34]">{wizard.floors} floors</strong>
                  </div>
                </div>
              </div>
            ) : null}

            {/* Saved Estimations List Option */}
            {savedEstimations && savedEstimations.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#1B3D34] block">Saved Estimations:</span>
                  {!isAuthenticated && (
                    <span className="text-[10px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                      Sign in required to link
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                  {savedEstimations.map((est) => {
                    const isSelected = linkProjectChoice === 'saved' && linkedProjectId === est.id;
                    return (
                      <div
                        key={est.id}
                        onClick={() => handleSelectSavedProject(est.id)}
                        className={`p-3 rounded-xl border text-xs transition-all cursor-pointer ${
                          isSelected
                            ? 'border-[#1B3D34] bg-emerald-50/50 ring-1 ring-[#1B3D34]'
                            : 'border-[#E5E7EB] bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between font-bold text-[#1B3D34]">
                          <span className="truncate">{est.name}</span>
                          {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                        </div>
                        <div className="text-[11px] text-[#707873] mt-1 flex justify-between">
                          <span>{est.buaSqFt} sq.ft</span>
                          <span className="font-mono font-semibold">{formatCurrency(est.totalCost)}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Option to Continue Without a Project */}
            <div
              onClick={handleClearProjectLink}
              className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                linkProjectChoice === 'none'
                  ? 'border-[#1B3D34] bg-emerald-50/50 ring-1 ring-[#1B3D34]'
                  : 'border-[#E5E7EB] bg-white hover:border-slate-300'
              }`}
            >
              <div>
                <span className="text-xs font-bold text-[#1B3D34] block">Continue without linking a project</span>
                <span className="text-[11px] text-[#707873]">
                  I don't have a saved calculation or prefer to discuss my requirements directly.
                </span>
              </div>
              {linkProjectChoice === 'none' && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
            </div>

            {/* Step 2 Actions */}
            <div className="pt-3 flex items-center justify-between border-t border-[#E5E7EB]">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-[#707873] hover:text-[#1B3D34] transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>

              <button
                type="button"
                onClick={() => setStep(3)}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#183B32] hover:bg-[#245747] text-white text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors"
              >
                <span>Review &amp; Pay {LAUNCH_CONSULTATION_PRICE_DISPLAY}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#C66B4E]" />
              </button>
            </div>
          </div>
        )}

        {/* ── STEP 3: REVIEW & PAY ── */}
        {step === 3 && (
          <div className="space-y-5">
            {/* Booking Summary Card */}
            <div className="bg-[#F8F8F6] p-4 sm:p-5 rounded-2xl border border-[#E5E7EB] space-y-3 text-xs">
              <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-2.5">
                <span className="text-[#707873]">Selected Expert:</span>
                <strong className="text-[#1B3D34] text-sm">{consultant.name} ({consultant.category})</strong>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[#707873]">Homeowner:</span>
                <span className="font-semibold text-[#1B3D34]">{homeownerName}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[#707873]">Contact Mobile:</span>
                <span className="font-semibold text-[#1B3D34]">{homeownerPhone}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[#707873]">Email:</span>
                <span className="font-semibold text-[#1B3D34]">{homeownerEmail}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[#707873]">Consultation Topic:</span>
                <span className="font-semibold text-[#1B3D34]">{consultationTopic}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[#707873]">Preferred Schedule:</span>
                <span className="font-semibold text-[#1B3D34]">
                  {preferredDate} ({preferredTime})
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[#707873]">Linked Project:</span>
                <span className="font-semibold text-[#1B3D34]">
                  {linkProjectChoice === 'saved' && linkedProjectId
                    ? `${savedEstimations.find((e) => e.id === linkedProjectId)?.name || 'Saved Project'} (Account Linked)`
                    : linkProjectChoice === 'current' && attachedSnapshot
                    ? `Hutty Project Snapshot Attached (${attachedSnapshot.totalBUASqFt ? `${attachedSnapshot.totalBUASqFt} sq.ft` : 'Workspace'})`
                    : 'None (Standalone Consultation)'}
                </span>
              </div>

              {/* Price Breakdown */}
              <div className="pt-2.5 border-t border-[#E5E7EB] flex items-center justify-between text-sm">
                <span className="font-bold text-[#1B3D34]">Total Consultation Fee:</span>
                <span className="font-mono font-extrabold text-base text-[#1B3D34]">
                  {LAUNCH_CONSULTATION_PRICE_DISPLAY}
                </span>
              </div>
            </div>

            {/* Cashfree Payment Awaiting Confirmation Banner */}
            {paymentPendingState && (
              <div className="p-4 bg-amber-50 rounded-2xl border border-amber-300 text-xs text-amber-900 space-y-3 animate-in fade-in">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-bold text-amber-950">
                    <Clock className="w-4 h-4 text-amber-700 shrink-0 animate-pulse" />
                    <span>Payment Awaiting Confirmation</span>
                  </div>
                  <span className="text-[10px] uppercase font-mono font-bold bg-amber-200/60 px-2 py-0.5 rounded text-amber-900">
                    Order Active
                  </span>
                </div>
                <p className="leading-relaxed">
                  {paymentPendingState.message}
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleResumePayment}
                    className="hutty-btn-primary px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>Resume Payment in Cashfree</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleCheckPaymentStatus(
                        paymentPendingState.requestId,
                        paymentPendingState.orderId,
                        paymentPendingState.paymentSessionId
                      )
                    }
                    disabled={isCheckingPaymentStatus}
                    className="px-4 py-2 rounded-xl text-xs font-bold border border-amber-400 bg-white hover:bg-amber-100 text-amber-900 transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isCheckingPaymentStatus ? 'animate-spin' : ''}`} />
                    <span>{isCheckingPaymentStatus ? 'Checking Status...' : 'Check Payment Status'}</span>
                  </button>
                </div>
              </div>
            )}

            {/* Calm Scheduling Reassurance */}
            <div className="p-4 bg-[#F7F3EA] rounded-2xl border border-[#E9DDC9] text-xs text-[#5C6660] space-y-1.5">
              <div className="flex items-center gap-2 font-semibold text-[#183B32]">
                <ShieldCheck className="w-4 h-4 text-[#245747] shrink-0" />
                <span>Important Scheduling Policy</span>
              </div>
              <p className="leading-relaxed">
                <strong className="text-[#18211E]">Payment confirms your consultation request</strong>, and the appointment time is finalized once Hutty confirms specialist availability and sends your meeting invitation.
              </p>
            </div>

            {/* Step 3 Actions */}
            <div className="pt-3 flex items-center justify-between border-t border-[#E5E7EB]">
              <button
                type="button"
                onClick={() => setStep(2)}
                disabled={isSubmittingBooking || isCheckingPaymentStatus}
                className="px-4 py-2 rounded-xl text-xs font-bold text-[#707873] hover:text-[#1B3D34] transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>

              <button
                type="button"
                onClick={handleInitiatePaymentAndSubmit}
                disabled={isSubmittingBooking || isCheckingPaymentStatus}
                className="hutty-btn-primary px-6 py-3 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer shadow-md hover:shadow-lg disabled:opacity-50"
              >
                {paymentPendingState ? (
                  <>
                    <CreditCard className="w-3.5 h-3.5 text-[#C66B4E]" />
                    <span>Resume Payment</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5 text-[#C66B4E]" />
                    <span>{isSubmittingBooking ? 'Securing Request...' : `Pay ${LAUNCH_CONSULTATION_PRICE_DISPLAY} Online`}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* ── STEP 4: REQUEST CONFIRMATION ── */}
        {step === 4 && confirmedRequest && (
          <div className="space-y-6 text-center py-2 animate-in fade-in duration-300">
            {/* Green Success Badge */}
            <div className="w-16 h-16 rounded-3xl bg-emerald-100 border border-emerald-200 text-emerald-800 flex items-center justify-center mx-auto shadow-xs">
              <CheckCircle2 className="w-8 h-8 text-emerald-700" />
            </div>

            <div>
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-300">
                Paid — Awaiting Admin Review
              </span>
              <h3 className="text-2xl font-extrabold text-[#1B3D34] mt-3 font-heading">
                Consultation Request Received
              </h3>
              <p className="text-xs sm:text-sm text-[#707873] mt-2 max-w-md mx-auto leading-relaxed">
                Your payment has been received. Our team will review your request and assign the appropriate expert.
                Your consultation time will be confirmed separately.
              </p>
            </div>

            {/* Confirmation Dossier Card */}
            <div className="bg-[#F8F8F6] rounded-2xl p-5 border border-[#E5E7EB] text-left text-xs space-y-2.5 max-w-md mx-auto">
              <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-2">
                <span className="text-[#707873]">Reference ID:</span>
                <span className="font-mono font-bold text-[#1B3D34]">{confirmedRequest.publicReference}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[#707873]">Expert:</span>
                <strong className="text-[#1B3D34]">{consultant.name}</strong>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[#707873]">Amount Paid:</span>
                <span className="font-mono font-bold text-emerald-800">{LAUNCH_CONSULTATION_PRICE_DISPLAY}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[#66716B]">Status:</span>
                <span className="font-semibold text-[#C66B4E]">Paid — Awaiting Admin Review</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[#707873]">Preferred Schedule:</span>
                <span className="font-semibold text-[#1B3D34]">
                  {confirmedRequest.preferredDate} ({confirmedRequest.preferredTime})
                </span>
              </div>
            </div>

            {/* Next Steps Card */}
            <div className="bg-white p-4 rounded-xl border border-[#E5E7EB] text-xs text-[#707873] text-left space-y-1.5 max-w-md mx-auto">
              <strong className="text-[#1B3D34] block">What happens next?</strong>
              <p>1. Hutty Admin reviews your topic and verifies expert availability.</p>
              <p>2. You will receive an email confirmation with the scheduled video/call link.</p>
              <p>3. If any schedule conflict arises, our team will propose alternative convenient slots.</p>
            </div>

            <div className="pt-2 flex justify-center">
              <button
                type="button"
                onClick={onClose}
                className="hutty-btn-primary px-6 py-2.5 rounded-xl text-xs font-bold cursor-pointer"
              >
                Close &amp; Return to Directory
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

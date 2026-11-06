import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, useSearchParams } from "react-router-dom";
import { RefreshCw } from "lucide-react";
import logo from "../assets/Images/AppLogo.png";
import {
  checkBackendHealth,
  markBackendAsReady,
} from "../utils/backendHealth";

/**
 * BackendLoadingScreen
 *
 * Minimalist, ultra-clean premium loading screen.
 * Displays only the centered Yumigo app logo with a sleek circular
 * animated progress bar wrapped around it.
 */
const BackendLoadingScreen = ({
  onReady,
  redirectOnReady = null,
  maxAttempts = 25, // ~60s with 2.5s polling
  pollIntervalMs = 2500,
}) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const targetRedirect = redirectOnReady || searchParams?.get("redirect") || "/";

  const [status, setStatus] = useState("checking"); // 'checking' | 'ready' | 'error'
  const [attemptCount, setAttemptCount] = useState(0);
  const [isRetrying, setIsRetrying] = useState(false);

  const isMountedRef = useRef(true);
  const pollTimerRef = useRef(null);

  // Availability check loop
  const runHealthCheck = useCallback(async () => {
    if (!isMountedRef.current) return;

    try {
      const result = await checkBackendHealth(7000);

      if (!isMountedRef.current) return;

      if (result.ok) {
        setStatus("ready");
        markBackendAsReady();

        setTimeout(() => {
          if (!isMountedRef.current) return;
          if (onReady) {
            onReady();
          } else if (navigate) {
            navigate(targetRedirect, { replace: true });
          }
        }, 500);
        return;
      }

      setAttemptCount((prev) => {
        const next = prev + 1;
        if (next >= maxAttempts) {
          setStatus("error");
        } else {
          pollTimerRef.current = setTimeout(runHealthCheck, pollIntervalMs);
        }
        return next;
      });
    } catch {
      if (!isMountedRef.current) return;
      setAttemptCount((prev) => {
        const next = prev + 1;
        if (next >= maxAttempts) {
          setStatus("error");
        } else {
          pollTimerRef.current = setTimeout(runHealthCheck, pollIntervalMs);
        }
        return next;
      });
    }
  }, [maxAttempts, pollIntervalMs, onReady, navigate, targetRedirect]);

  useEffect(() => {
    isMountedRef.current = true;
    runHealthCheck();

    return () => {
      isMountedRef.current = false;
      if (pollTimerRef.current) clearTimeout(pollTimerRef.current);
    };
  }, [runHealthCheck]);

  // Manual Retry Handler
  const handleRetry = async () => {
    if (isRetrying) return;
    setIsRetrying(true);
    setStatus("checking");
    setAttemptCount(0);

    if (pollTimerRef.current) clearTimeout(pollTimerRef.current);
    await runHealthCheck();

    if (isMountedRef.current) {
      setIsRetrying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#fafafa] dark:bg-[#0c0c0e] text-neutral-900 dark:text-neutral-100 transition-colors duration-300 font-sans select-none overflow-hidden">
      {/* Subtle soft ambient glow centered behind the logo */}
      <div className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-gradient-to-tr from-primary-light/10 via-amber-500/5 to-transparent blur-3xl pointer-events-none" />

      {/* Main Centered Stage */}
      <div className="relative z-10 flex flex-col items-center justify-center">
        {/* Logo with Surrounding Circular Progress Ring */}
        <div className="relative w-36 h-36 sm:w-40 sm:h-40 flex items-center justify-center">
          {/* Circular Progress Ring SVG */}
          <svg
            className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
            viewBox="0 0 140 140"
          >
            <defs>
              <linearGradient
                id="yumigo-ring-gradient"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#FF5722" />
                <stop offset="60%" stopColor="#FF7043" />
                <stop offset="100%" stopColor="#FFB300" />
              </linearGradient>
            </defs>

            {/* Background Track Circle */}
            <circle
              cx="70"
              cy="70"
              r="60"
              fill="none"
              strokeWidth="3"
              className="stroke-neutral-200/80 dark:stroke-neutral-800/80"
            />

            {/* Animated Rotating Progress Stroke */}
            <motion.circle
              cx="70"
              cy="70"
              r="60"
              fill="none"
              stroke="url(#yumigo-ring-gradient)"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray="377" // 2 * PI * 60 = 376.99
              animate={
                status === "ready"
                  ? { strokeDashoffset: 0, rotate: 360 }
                  : status === "error"
                  ? { strokeDashoffset: 190, rotate: 0 }
                  : {
                      strokeDashoffset: [290, 90, 290],
                      rotate: 360,
                    }
              }
              transition={
                status === "ready"
                  ? { duration: 0.4, ease: "easeOut" }
                  : status === "error"
                  ? { duration: 0.3 }
                  : {
                      strokeDashoffset: {
                        repeat: Infinity,
                        duration: 2.2,
                        ease: "easeInOut",
                      },
                      rotate: {
                        repeat: Infinity,
                        duration: 1.5,
                        ease: "linear",
                      },
                    }
              }
              style={{ transformOrigin: "center" }}
            />
          </svg>

          {/* Centered App Logo */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{
              scale: status === "ready" ? [1, 1.05] : [0.98, 1.02, 0.98],
              opacity: 1,
            }}
            transition={{
              scale:
                status === "ready"
                  ? { duration: 0.3 }
                  : { repeat: Infinity, duration: 2.6, ease: "easeInOut" },
              opacity: { duration: 0.4 },
            }}
            className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden flex items-center justify-center p-1.5 shadow-md bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800"
          >
            <img
              src={logo}
              alt="Yumigo"
              className="w-full h-full object-contain rounded-full"
            />
          </motion.div>
        </div>

        {/* Minimalist, Clean Text Below */}
        <AnimatePresence mode="wait">
          {status === "checking" && (
            <motion.div
              key="checking"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.3 }}
              className="mt-6 flex flex-col items-center text-center"
            >
              <p className="text-sm sm:text-base font-semibold tracking-wide text-neutral-700 dark:text-neutral-200">
                Getting things ready…
              </p>
              <p className="text-xs text-neutral-400 dark:text-neutral-500 mt-1">
                Waking up cloud server
              </p>
            </motion.div>
          )}

          {status === "ready" && (
            <motion.div
              key="ready"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="mt-6 text-center"
            >
              <p className="text-sm sm:text-base font-semibold text-emerald-600 dark:text-emerald-400">
                Ready!
              </p>
            </motion.div>
          )}

          {status === "error" && (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.3 }}
              className="mt-6 flex flex-col items-center text-center"
            >
              <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mb-3 max-w-xs">
                Server is taking longer to wake up.
              </p>

              <button
                type="button"
                onClick={handleRetry}
                disabled={isRetrying}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-gradient-to-r from-primary-light to-amber-500 hover:from-primary-dark hover:to-amber-600 text-white text-xs font-semibold shadow-sm transition-all cursor-pointer active:scale-95 disabled:opacity-50"
              >
                <RefreshCw
                  size={12}
                  className={isRetrying ? "animate-spin" : ""}
                />
                <span>{isRetrying ? "Connecting..." : "Retry"}</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default BackendLoadingScreen;

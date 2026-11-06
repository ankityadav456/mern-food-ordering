import React, { useState, useEffect, useRef } from "react";
import BackendLoadingScreen from "./BackendLoadingScreen";
import {
  isBackendKnownReady,
  checkBackendHealth,
  markBackendAsReady,
} from "../utils/backendHealth";

/**
 * BackendWarmupGate
 *
 * Checks backend availability before mounting child components and providers.
 * If backend is already running (hot start or local development), it renders children
 * instantly with zero perceptible delay.
 * If the Render backend is sleeping (cold start), it displays BackendLoadingScreen
 * until the server is awake, preventing failed API calls and error toasts across the app.
 */
const BackendWarmupGate = ({ children }) => {
  // If known to be ready from this session, mount immediately
  const [isReady, setIsReady] = useState(() => isBackendKnownReady());
  const [showLoadingScreen, setShowLoadingScreen] = useState(!isBackendKnownReady());
  const initialCheckDone = useRef(isBackendKnownReady());

  useEffect(() => {
    if (initialCheckDone.current) return;
    initialCheckDone.current = true;

    let isMounted = true;

    // Quick initial ping (2.5s timeout) to see if backend is already warm
    checkBackendHealth(2500).then((res) => {
      if (!isMounted) return;

      if (res.ok) {
        markBackendAsReady();
        setIsReady(true);
        setShowLoadingScreen(false);
      } else {
        // Cold start in progress, show modern loading screen
        setShowLoadingScreen(true);
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleReady = () => {
    markBackendAsReady();
    setIsReady(true);
    setShowLoadingScreen(false);
  };

  if (!isReady && showLoadingScreen) {
    return <BackendLoadingScreen onReady={handleReady} />;
  }

  return children;
};

export default BackendWarmupGate;

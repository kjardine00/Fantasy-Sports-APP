"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";

interface UseDraftNavigationReturn {
  showNavigationModal: boolean;
  handleConfirmNavigation: () => void;
  handleCancelNavigation: () => void;
  disableBlocking: () => void;
}
export function useDraftNavigation(): UseDraftNavigationReturn {
  const router = useRouter();
  const [showNavigationModal, setShowNavigationModal] = useState(false);
  const pendingNavigationRef = useRef<string | null>(null);
  const shouldBlockNavigationRef = useRef(true);

  // Warn user before navigating away from draft page (browser-level navigation)
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (shouldBlockNavigationRef.current) {
        e.preventDefault();
        // Modern browsers ignore custom messages and show their own
        e.returnValue = "";
        return "";
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);

  // Intercept link clicks for internal navigation
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (!shouldBlockNavigationRef.current) return;

      const target = e.target as HTMLElement;
      const link = target.closest('a[href]') as HTMLAnchorElement;

      if (link && link.href) {
        const url = new URL(link.href);
        const currentUrl = new URL(window.location.href);

        // Only intercept internal navigation (same origin)
        if (url.origin === currentUrl.origin && url.pathname !== currentUrl.pathname) {
          e.preventDefault();
          e.stopPropagation();
          pendingNavigationRef.current = url.pathname;
          setShowNavigationModal(true);
        }
      }
    };

    document.addEventListener('click', handleClick, true);

    return () => {
      document.removeEventListener('click', handleClick, true);
    };
  }, []);

  // Handle navigation confirmation
  const handleConfirmNavigation = useCallback(() => {
    shouldBlockNavigationRef.current = false;
    setShowNavigationModal(false);

    if (pendingNavigationRef.current) {
      router.push(pendingNavigationRef.current);
      pendingNavigationRef.current = null;
    }
  }, [router]);

  const handleCancelNavigation = useCallback(() => {
    setShowNavigationModal(false);
    pendingNavigationRef.current = null;
  }, []);

  const disableBlocking = useCallback(() => {
    shouldBlockNavigationRef.current = false;
  }, []);

  return {
    showNavigationModal,
    handleConfirmNavigation,
    handleCancelNavigation,
    disableBlocking,
  };
}

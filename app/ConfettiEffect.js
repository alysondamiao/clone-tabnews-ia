"use client";

import dynamic from "next/dynamic";
import { useCallback, useState, useSyncExternalStore } from "react";

const Confetti = dynamic(() => import("react-confetti"), {
  ssr: false,
});

const CONFETTI_STYLE = {
  position: "fixed",
  inset: 0,
  pointerEvents: "none",
  zIndex: 50,
};

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const EMPTY_VIEWPORT = { width: 0, height: 0 };
let cachedViewport = EMPTY_VIEWPORT;

function noopSubscribe() {
  return () => {};
}

function subscribeToReducedMotion(callback) {
  const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
  mediaQuery.addEventListener("change", callback);

  return () => {
    mediaQuery.removeEventListener("change", callback);
  };
}

function getReducedMotionSnapshot() {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getReducedMotionServerSnapshot() {
  return true;
}

function subscribeToViewport(callback) {
  let frameId = null;

  const handleResize = () => {
    if (frameId !== null) {
      return;
    }

    frameId = window.requestAnimationFrame(() => {
      frameId = null;
      callback();
    });
  };

  window.addEventListener("resize", handleResize, { passive: true });

  return () => {
    window.removeEventListener("resize", handleResize);
    if (frameId !== null) {
      window.cancelAnimationFrame(frameId);
    }
  };
}

function getViewportSnapshot() {
  const width = window.innerWidth;
  const height = window.innerHeight;

  if (cachedViewport.width === width && cachedViewport.height === height) {
    return cachedViewport;
  }

  cachedViewport = { width, height };
  return cachedViewport;
}

function getViewportServerSnapshot() {
  return EMPTY_VIEWPORT;
}

export default function ConfettiEffect() {
  const [isActive, setIsActive] = useState(true);
  const prefersReducedMotion = useSyncExternalStore(
    isActive ? subscribeToReducedMotion : noopSubscribe,
    isActive ? getReducedMotionSnapshot : getReducedMotionServerSnapshot,
    getReducedMotionServerSnapshot,
  );

  const shouldRender = isActive && !prefersReducedMotion;

  const viewport = useSyncExternalStore(
    shouldRender ? subscribeToViewport : noopSubscribe,
    shouldRender ? getViewportSnapshot : getViewportServerSnapshot,
    getViewportServerSnapshot,
  );

  const handleComplete = useCallback(() => {
    setIsActive(false);
  }, []);

  if (!shouldRender || viewport.width === 0 || viewport.height === 0) {
    return null;
  }

  return (
    <Confetti
      width={viewport.width}
      height={viewport.height}
      numberOfPieces={280}
      recycle={false}
      gravity={0.22}
      onConfettiComplete={handleComplete}
      style={CONFETTI_STYLE}
    />
  );
}

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { playRestEndBell, unlockAudio } from "./restTimerSound";

const RestTimerContext = createContext(null);

const REST_END_KEY = "gym-rest-end-at";

function readStoredEndAt() {
  try {
    const value = Number(localStorage.getItem(REST_END_KEY));
    return Number.isFinite(value) && value > 0 ? value : null;
  } catch {
    return null;
  }
}

function storeEndAt(endAt) {
  try {
    localStorage.setItem(REST_END_KEY, String(endAt));
  } catch {}
}

function clearStoredEndAt() {
  try {
    localStorage.removeItem(REST_END_KEY);
  } catch {}
}

function secondsUntil(endAt) {
  return Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
}

export function RestTimerProvider({ children }) {
  const [restRemaining, setRestRemaining] = useState(null);
  const restEndAtRef = useRef(null);
  const restTimerRef = useRef(null);

  const stopTimer = useCallback(() => {
    if (restTimerRef.current) {
      clearInterval(restTimerRef.current);
      restTimerRef.current = null;
    }
    restEndAtRef.current = null;
  }, []);

  const runTimer = useCallback(
    (endAt) => {
      stopTimer();

      restEndAtRef.current = endAt;
      setRestRemaining(secondsUntil(endAt));

      restTimerRef.current = window.setInterval(() => {
        const remaining = secondsUntil(restEndAtRef.current);

        if (remaining <= 0) {
          stopTimer();
          clearStoredEndAt();
          setRestRemaining(null);
          playRestEndBell();
          return;
        }

        setRestRemaining(remaining);
      }, 250);
    },
    [stopTimer]
  );

  const cancelRest = useCallback(() => {
    stopTimer();
    clearStoredEndAt();
    setRestRemaining(null);
  }, [stopTimer]);

  const startRest = useCallback(
    (durationSeconds) => {
      const endAt = Date.now() + durationSeconds * 1000;
      storeEndAt(endAt);
      runTimer(endAt);
    },
    [runTimer]
  );

  // Recupera un descanso en curso tras recargar o volver a abrir la app.
  useEffect(() => {
    const endAt = readStoredEndAt();
    if (endAt === null) return;

    if (endAt > Date.now()) {
      runTimer(endAt);
      return;
    }

    // Si terminó mientras la app estaba cerrada, se descarta sin sonar.
    clearStoredEndAt();
  }, [runTimer]);

  // Prepara el audio en cada toque (no reproduce nada) para que la campana pueda sonar a su hora.
  useEffect(() => {
    window.addEventListener("pointerdown", unlockAudio, { passive: true });
    window.addEventListener("keydown", unlockAudio);
    return () => {
      window.removeEventListener("pointerdown", unlockAudio);
      window.removeEventListener("keydown", unlockAudio);
    };
  }, []);

  useEffect(() => () => stopTimer(), [stopTimer]);

  const value = useMemo(
    () => ({ restRemaining, startRest, cancelRest }),
    [restRemaining, startRest, cancelRest]
  );

  return <RestTimerContext.Provider value={value}>{children}</RestTimerContext.Provider>;
}

export function useRestTimer() {
  const context = useContext(RestTimerContext);

  if (!context) {
    throw new Error("useRestTimer debe usarse dentro de RestTimerProvider");
  }

  return context;
}

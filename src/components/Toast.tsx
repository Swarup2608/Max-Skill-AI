"use client";

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { FiCheck } from "react-icons/fi";

const ToastCtx = createContext<(msg: string) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState("");
  const [show, setShow] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const toast = useCallback((m: string) => {
    setMsg(m);
    setShow(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setShow(false), 1800);
  }, []);

  return (
    <ToastCtx.Provider value={toast}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-7 left-1/2 z-[120] flex -translate-x-1/2 items-center gap-2 rounded-full bg-navy px-5 py-3 text-sm text-white shadow-[0_20px_40px_-15px_rgba(0,0,0,.5)] transition-all duration-400 ease-out-soft ${
          show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-10 opacity-0"
        }`}
      >
        <span className="grid size-5 place-items-center rounded-full bg-coral">
          <FiCheck className="size-3" />
        </span>
        {msg}
      </div>
    </ToastCtx.Provider>
  );
}

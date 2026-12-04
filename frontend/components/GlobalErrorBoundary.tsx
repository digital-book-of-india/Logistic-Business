"use client";

import React, { Component, ErrorInfo, ReactNode } from "react";
import { AlertCircle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

class GlobalErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(_: Error): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[100dvh] flex items-center justify-center bg-[#f8fafc] text-[#0d1d3a] p-4 overflow-hidden relative font-sans">
          {/* Subtle Background Accents */}
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-100/60 blur-[130px] rounded-full -mr-64 -mt-64 pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-amber-100/50 blur-[130px] rounded-full -ml-64 -mb-64 pointer-events-none" />

          {/* Clean White Card */}
          <div className="max-w-lg w-full bg-white p-8 sm:p-12 rounded-[2.5rem] border border-slate-200/90 text-center flex flex-col items-center gap-7 shadow-[0_20px_60px_-15px_rgba(15,23,42,0.12)] relative z-10">
            {/* Animated Icon Container */}
            <div className="w-20 h-20 rounded-3xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#2563eb] relative">
              <div className="absolute inset-0 bg-blue-200/40 rounded-3xl animate-ping" />
              <AlertCircle size={38} className="relative z-10" />
            </div>

            {/* Heading & Details */}
            <div className="space-y-3">
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-[#0d1d3a]">
                Server <span className="text-[#2563eb]">Maintenance</span> In Progress
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                We are currently working upon server maintenance to provide you
                with a smoother experience. We&apos;ll be back online very shortly.
              </p>
            </div>

            {/* Progress Bar */}
            <div className="w-full space-y-3">
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200/60">
                <div className="h-full bg-gradient-to-r from-blue-500 to-[#2563eb] w-1/3 rounded-full animate-[progress_2s_infinite_linear]" />
              </div>
              <p className="text-[11px] font-black uppercase tracking-widest text-[#2563eb]">
                Optimizing Database &amp; Systems...
              </p>
            </div>

            {/* Action Button */}
            <Button
              onClick={() => window.location.reload()}
              className="w-full h-13 rounded-2xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-bold gap-2 text-sm active:scale-95 transition-all shadow-lg shadow-blue-500/25 cursor-pointer"
            >
              <RotateCcw size={17} /> Check Status Now
            </Button>

            <p className="text-[10px] uppercase tracking-widest font-black text-slate-400">
              Digital Book of India / System Shield
            </p>
          </div>

          <style jsx>{`
            @keyframes progress {
              0% {
                transform: translateX(-100%);
              }
              100% {
                transform: translateX(300%);
              }
            }
          `}</style>
        </div>
      );
    }

    return this.props.children;
  }
}

export default GlobalErrorBoundary;
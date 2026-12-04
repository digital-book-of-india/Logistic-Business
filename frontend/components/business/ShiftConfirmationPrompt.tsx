"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Clock, CalendarClock, Power, RotateCcw, XCircle, Loader2, Info } from "lucide-react";


export default function ShiftConfirmationPrompt() {
    const [pendingConfirmations, setPendingConfirmations] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [rescheduleId, setRescheduleId] = useState<string | null>(null);
    const [rescheduleTime, setRescheduleTime] = useState("");

    // Generate time options for dropdown (15-minute intervals, starting 30 mins from now)
    const getTimeOptions = () => {
        const options = [];
        const now = new Date();
        const currentHour = now.getHours();
        const currentMinute = now.getMinutes();

        for (let i = 0; i < 24; i++) {
            for (let j = 0; j < 60; j += 15) {
                const diffInMinutes = (i * 60 + j) - (currentHour * 60 + currentMinute);
                // Only allow times that are at least 30 minutes in the future today
                if (diffInMinutes >= 30) {
                    const hour12 = i % 12 || 12;
                    const ampm = i < 12 ? 'AM' : 'PM';
                    const minStr = j.toString().padStart(2, '0');
                    const value = `${i.toString().padStart(2, '0')}:${minStr}`;
                    const label = `${hour12}:${minStr} ${ampm}`;
                    options.push({ value, label });
                }
            }
        }
        return options;
    };

    const timeOptions = getTimeOptions();

    const fetchPendingConfirmations = async () => {
        try {
            const API_URL = process.env.NEXT_PUBLIC_API_URL;
            const res = await fetch(`${API_URL}/shifts/confirmations/pending`, {
                credentials: 'include'
            });
            const data = await res.json();
            if (data.success && data.data) {
                setPendingConfirmations(data.data);
            }
        } catch (err) {
            console.error("Failed to fetch pending confirmations", err);
        }
    };

    useEffect(() => {
        fetchPendingConfirmations();
        const interval = setInterval(fetchPendingConfirmations, 60000); // Check every minute
        return () => clearInterval(interval);
    }, []);

    const handleConfirm = async (id: string) => {
        setLoading(true);
        try {
            const API_URL = process.env.NEXT_PUBLIC_API_URL;
            const res = await fetch(`${API_URL}/shifts/confirmations/${id}/confirm`, {
                method: 'POST',
                credentials: 'include'
            });
            const data = await res.json();
            if (data.success) {
                toast.success("Opening confirmed! You are now online.");
                fetchPendingConfirmations();
            } else {
                toast.error("Failed to confirm opening.");
            }
        } catch (err) {
            toast.error("Server error while confirming opening.");
        } finally {
            setLoading(false);
        }
    };

    const handleReschedule = async (id: string) => {
        if (!rescheduleTime) {
            toast.error("Please select a valid time.");
            return;
        }

        setLoading(true);
        try {
            // Create a Date object for today with the selected time
            const [hours, minutes] = rescheduleTime.split(':');
            const newDate = new Date();
            newDate.setHours(parseInt(hours, 10));
            newDate.setMinutes(parseInt(minutes, 10));
            newDate.setSeconds(0);

            // Validation: Must be at least 30 minutes in the future
            const now = new Date();
            const diffInMinutes = (newDate.getTime() - now.getTime()) / (1000 * 60);

            if (diffInMinutes < 30) {
                toast.error("Reschedule time must be at least 30 minutes from now.");
                setLoading(false);
                return;
            }

            const newStartTime = newDate.toISOString();

            const API_URL = process.env.NEXT_PUBLIC_API_URL;
            const res = await fetch(`${API_URL}/shifts/confirmations/${id}/reschedule`, {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ newStartTime })
            });
            const data = await res.json();
            if (data.success) {
                toast.success("Shift rescheduled.");
                setRescheduleId(null);
                setRescheduleTime("");
                fetchPendingConfirmations();
            } else {
                toast.error("Failed to reschedule shift.");
            }
        } catch (err) {
            toast.error("Server error while rescheduling shift.");
        } finally {
            setLoading(false);
        }
    };

    const handleClose = async (id: string) => {
        if (!confirm("Are you sure you want to stay closed today?")) return;

        setLoading(true);
        try {
            const API_URL = process.env.NEXT_PUBLIC_API_URL;
            const res = await fetch(`${API_URL}/shifts/confirmations/${id}/close`, {
                method: 'POST',
                credentials: 'include'
            });
            const data = await res.json();
            if (data.success) {
                toast.success("Shift marked as closed for today.");
                fetchPendingConfirmations();
            } else {
                toast.error("Failed to close shift.");
            }
        } catch (err) {
            toast.error("Server error while closing shift.");
        } finally {
            setLoading(false);
        }
    };

    if (pendingConfirmations.length === 0) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0d1d3a]/40 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in">
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="shift-prompt-title"
                className="w-full sm:max-w-md max-h-[92vh] overflow-y-auto bg-white border border-slate-200 rounded-t-3xl sm:rounded-3xl shadow-[0_30px_80px_-20px_rgba(13,29,58,0.45)] animate-in zoom-in-95 text-[#0d1d3a]"
            >
                <div className="px-5 sm:px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-blue-50/80 to-white flex items-start gap-3">
                    <div className="w-11 h-11 rounded-xl bg-[#2563eb] flex items-center justify-center shrink-0 shadow-[0_6px_14px_-4px_rgba(37,99,235,0.55)]">
                        <Clock size={20} className="text-white" />
                    </div>
                    <div>
                        <h3 id="shift-prompt-title" className="font-black text-lg tracking-tight leading-tight">
                            Action <span className="font-serif italic font-normal text-[#2563eb]">Required</span>
                        </h3>
                        <p className="text-slate-500 text-[13px] font-medium mt-1 leading-snug">
                            Your business is scheduled to open soon. Please confirm your opening time to appear online to customers.
                        </p>
                    </div>
                </div>

                <div className="p-5 sm:p-6 space-y-4">
                    {pendingConfirmations.map(conf => (
                        <div key={conf._id} className="flex flex-col gap-4 bg-slate-50/80 p-4 rounded-2xl border border-slate-200">
                            <div className="flex items-center gap-3 p-3 rounded-xl bg-white border border-slate-200/80">
                                <CalendarClock size={18} className="text-[#2563eb] shrink-0" />
                                <div className="min-w-0">
                                    <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Scheduled</p>
                                    <p className="text-sm font-black">
                                        {new Date(conf.scheduledStartTime).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', year: 'numeric' })} at {new Date(conf.scheduledStartTime).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' })}
                                    </p>
                                </div>
                            </div>

                            {rescheduleId === conf._id ? (
                                <div className="flex flex-col gap-2">
                                    <label htmlFor={`reschedule-${conf._id}`} className="text-[11px] font-extrabold uppercase tracking-widest text-slate-500">Select new opening time</label>
                                    <select
                                        id={`reschedule-${conf._id}`}
                                        value={rescheduleTime}
                                        onChange={(e) => setRescheduleTime(e.target.value)}
                                        className="h-12 rounded-xl bg-white border border-slate-200 px-4 text-sm font-semibold text-[#0d1d3a] outline-none transition-all focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
                                    >
                                        <option value="" disabled>Select Time</option>
                                        {timeOptions.map(opt => (
                                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                                        ))}
                                    </select>
                                    {timeOptions.length === 0 && (
                                        <p className="text-xs text-red-500 font-semibold">No valid times available today.</p>
                                    )}
                                    <div className="flex gap-2 mt-2">
                                        <button
                                            disabled={loading || !rescheduleTime}
                                            onClick={() => handleReschedule(conf._id)}
                                            className="flex-1 h-11 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-[0_6px_16px_-6px_rgba(37,99,235,0.6)] transition-all active:scale-[0.98] disabled:opacity-50"
                                        >
                                            {loading ? <Loader2 size={16} className="animate-spin" /> : "Save"}
                                        </button>
                                        <button
                                            disabled={loading}
                                            onClick={() => setRescheduleId(null)}
                                            className="flex-1 h-11 rounded-xl bg-white border border-slate-200 text-slate-700 font-bold text-sm hover:bg-slate-50 transition-all disabled:opacity-50"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex flex-col gap-3">
                                    <button
                                        disabled={loading}
                                        onClick={() => handleConfirm(conf._id)}
                                        className="w-full h-12 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-[0_8px_18px_-6px_rgba(16,185,129,0.6)] hover:-translate-y-0.5 active:scale-[0.98] transition-all disabled:opacity-50 disabled:translate-y-0"
                                    >
                                        {loading ? <Loader2 size={16} className="animate-spin" /> : <><Power size={16} /> Open Now</>}
                                    </button>
                                    <div className="grid grid-cols-2 gap-2">
                                        <button
                                            disabled={loading}
                                            onClick={() => setRescheduleId(conf._id)}
                                            className="h-11 rounded-xl bg-white border border-slate-200 text-slate-700 font-bold text-sm inline-flex items-center justify-center gap-1.5 hover:border-blue-200 hover:text-[#2563eb] transition-all disabled:opacity-50"
                                        >
                                            <RotateCcw size={14} /> Reschedule
                                        </button>
                                        <button
                                            disabled={loading}
                                            onClick={() => handleClose(conf._id)}
                                            className="h-11 rounded-xl bg-white border border-red-200 text-red-600 font-bold text-sm inline-flex items-center justify-center gap-1.5 hover:bg-red-50 transition-all disabled:opacity-50"
                                        >
                                            <XCircle size={14} /> Closed
                                        </button>
                                    </div>
                                    <p className="flex items-start gap-1.5 text-[11px] text-slate-500 font-medium px-1">
                                        <Info size={12} className="shrink-0 mt-0.5 text-slate-400" />
                                        Note: Marking as &quot;Closed&quot; will keep your business offline for this shift today.
                                    </p>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

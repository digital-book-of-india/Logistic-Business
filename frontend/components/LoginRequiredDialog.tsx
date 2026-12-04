"use client";

import { useRouter } from "next/navigation";
import { LogIn } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

// Popup shown when a logged-out visitor tries something that needs an account
// (e.g. "Request a quote"). "Login" returns them to `redirectTo` after signing in.
export default function LoginRequiredDialog({
    open,
    onOpenChange,
    redirectTo,
    message = "Please login to continue.",
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    redirectTo: string;
    message?: string;
}) {
    const router = useRouter();

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-sm rounded-3xl p-7 text-center sm:max-w-sm">
                <DialogHeader className="items-center space-y-3 text-center sm:text-center">
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-[#2563eb]">
                        <LogIn size={26} />
                    </span>
                    <DialogTitle className="text-xl font-bold text-[#0d1d3a]">Login required</DialogTitle>
                    <DialogDescription className="text-sm font-medium text-slate-500">{message}</DialogDescription>
                </DialogHeader>
                <div className="mt-5 flex flex-col gap-2.5">
                    <button
                        type="button"
                        onClick={() => router.push(`/login?redirect=${encodeURIComponent(redirectTo)}`)}
                        className="h-11 cursor-pointer rounded-xl bg-[#2563eb] text-sm font-bold uppercase tracking-wider text-white shadow-md shadow-blue-500/25 transition-colors hover:bg-[#1d4ed8]"
                    >
                        Login to continue
                    </button>
                    <button
                        type="button"
                        onClick={() => onOpenChange(false)}
                        className="h-11 cursor-pointer rounded-xl border border-slate-200 bg-white text-sm font-bold text-slate-600 transition-colors hover:bg-slate-50"
                    >
                        Not now
                    </button>
                </div>
            </DialogContent>
        </Dialog>
    );
}

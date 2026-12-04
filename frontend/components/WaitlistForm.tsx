





"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import axios from "axios";
import { toast } from "sonner";
import { Loader2, ArrowRight, Mail, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";

const waitlistSchema = z.object({
  email: z.string().email("Invalid email address"),
  plan: z.enum(['Micro', 'Growth', 'Pro', 'Enterprise'], {
    required_error: "Please select a plan",
  }),
});

interface WaitlistFormProps {
  defaultPlan?: 'Micro' | 'Growth' | 'Pro' | 'Enterprise';
}

import { useAuth } from "@/hooks/useAuth";

export default function WaitlistForm({ defaultPlan = 'Growth' }: WaitlistFormProps) {
  const { isLoggedIn, user, type } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(waitlistSchema),
    defaultValues: {
      email: user?.email || "",
      plan: defaultPlan
    }
  });

  const onSubmit = async (data: any) => {
    if (!isLoggedIn) {
      toast.error("Please login to join the waitlist");
      return;
    }

    setIsLoading(true);
    try {
      const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api";
      const submissionData = {
        ...data,
        userId: user?._id || user?.id,
        userModel: type === 'business' ? 'Business' : 'User'
      };

      const res = await axios.post(`${API_BASE}/business-suites/waitlist`, submissionData);
      toast.success(res.data.message || "Successfully joined the waitlist!");
      reset();
    } catch (err: any) {
      toast.error(err.response?.data?.error || err.response?.data?.message || "Failed to join waitlist.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Email Field */}
        <div className="space-y-2">
          <label className="text-xs font-black uppercase tracking-wider text-slate-800 ml-1 flex items-center gap-2">
            <Mail size={14} className="text-blue-600" /> Official Email
          </label>
          <input
            {...register("email")}
            className={`w-full h-14 px-5 rounded-2xl !bg-white border-2 ${
              errors.email ? 'border-rose-500' : 'border-slate-300'
            } outline-none focus:!border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all text-sm font-bold !text-slate-900 placeholder:!text-slate-400 shadow-xs`}
            placeholder="Enter your business email"
          />
          {errors.email && (
            <p className="text-rose-600 text-xs font-bold ml-1 uppercase">{errors.email.message as string}</p>
          )}
        </div>

        {/* Interested Plan Select Field */}
        <div className="space-y-2">
          <label className="text-xs font-black uppercase tracking-wider text-slate-800 ml-1 flex items-center gap-2">
            <Layers size={14} className="text-blue-600" /> Interested Plan
          </label>
          <div className="relative">
            <select
              {...register("plan")}
              className={`w-full h-14 px-5 pr-12 rounded-2xl !bg-white border-2 ${
                errors.plan ? 'border-rose-500' : 'border-slate-300'
              } outline-none focus:!border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all text-sm font-bold !text-slate-900 appearance-none cursor-pointer shadow-xs`}
            >
              <option value="Micro" className="!bg-white !text-slate-900 font-bold py-2">
                Micro Plan (₹3,540/yr)
              </option>
              <option value="Growth" className="!bg-white !text-slate-900 font-bold py-2">
                Growth Plan (₹36,500/yr)
              </option>
              <option value="Pro" className="!bg-white !text-slate-900 font-bold py-2">
                Pro Plan (₹3,65,000/yr)
              </option>
              <option value="Enterprise" className="!bg-white !text-slate-900 font-bold py-2">
                Enterprise Plan (₹36,50,000/yr)
              </option>
            </select>
            <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-blue-600">
              <ArrowRight size={16} className="rotate-90 stroke-[2.5]" />
            </div>
          </div>
          {errors.plan && (
            <p className="text-rose-600 text-xs font-bold ml-1 uppercase">{errors.plan.message as string}</p>
          )}
        </div>
      </div>

      {/* Submit Button */}
      <Button
        disabled={isLoading}
        type="submit"
        className="w-full h-14 bg-blue-600 hover:bg-blue-700 text-white font-black uppercase tracking-[0.15em] text-xs shadow-md shadow-blue-600/30 group rounded-2xl active:scale-95 transition-all cursor-pointer"
      >
        {isLoading ? (
          <Loader2 className="animate-spin w-5 h-5 mx-auto" />
        ) : (
          <span className="flex items-center justify-center gap-2">
            Secure Early Access
            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform stroke-[2.5]" />
          </span>
        )}
      </Button>
    </form>
  );
}
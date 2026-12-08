"use client";

import { useState } from "react";
import { Button } from "@nextui-org/react";
import {
  HiOutlineShieldCheck,
  HiOutlineArrowRightOnRectangle,
  HiOutlineShieldExclamation,
  HiOutlineDevicePhoneMobile,
} from "react-icons/hi2";
import { useAuth } from "@/context/AuthContext";
import toast from "react-hot-toast";

export default function AccountSecurity() {
  const { logout, logoutAll } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isLoggingOutAll, setIsLoggingOutAll] = useState(false);

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      await logout();
      toast.success("Logged out successfully");
    } catch {
      toast.error("Failed to log out. Please try again.");
    } finally {
      setIsLoggingOut(false);
    }
  };

  const handleLogoutAll = async () => {
    try {
      setIsLoggingOutAll(true);
      await logoutAll();
      toast.success("Logged out of all sessions");
    } catch {
      toast.error("Failed to log out all sessions. Please try again.");
    } finally {
      setIsLoggingOutAll(false);
    }
  };

  return (
    <section className="rounded-3xl bg-zinc-900/60 border border-zinc-800/80 overflow-hidden">
      {/* Header */}
      <div className="px-5 sm:px-7 py-5 border-b border-zinc-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand/10 border border-brand/25 text-brand flex items-center justify-center flex-shrink-0">
            <HiOutlineShieldCheck className="text-xl" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold tracking-tight text-white">
              Account &amp; Session Security
            </h2>
            <p className="text-xs text-zinc-400">
              Manage your active login sessions and device access
            </p>
          </div>
        </div>

        <span className="self-start sm:self-auto inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-brand/10 text-brand border border-brand/25">
          <span className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse" />
          Session Protected
        </span>
      </div>

      {/* Action Rows */}
      <div className="divide-y divide-zinc-800/70">
        {/* Row 1: Current Device */}
        <div className="px-5 sm:px-7 py-4 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-zinc-900/80 transition-colors">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center text-xl flex-shrink-0">
              <HiOutlineDevicePhoneMobile />
            </div>
            <div className="space-y-0.5">
              <h3 className="text-sm font-bold text-white">Current Device</h3>
              <p className="text-xs text-zinc-400">
                Sign out of your account on this browser session only.
              </p>
            </div>
          </div>

          <Button
            variant="bordered"
            size="sm"
            isLoading={isLoggingOut}
            isDisabled={isLoggingOutAll}
            onClick={handleLogout}
            startContent={
              !isLoggingOut && (
                <HiOutlineArrowRightOnRectangle className="text-base" />
              )
            }
            className="sm:w-auto w-full rounded-xl border-zinc-700 hover:border-zinc-500 bg-zinc-950/60 text-zinc-200 font-semibold px-4 h-9 flex-shrink-0"
          >
            {isLoggingOut ? "Signing Out..." : "Sign Out"}
          </Button>
        </div>

        {/* Row 2: All Devices */}
        <div className="px-5 sm:px-7 py-4 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-zinc-900/80 transition-colors">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center text-xl flex-shrink-0">
              <HiOutlineShieldExclamation />
            </div>
            <div className="space-y-0.5">
              <h3 className="text-sm font-bold text-white">
                All Devices &amp; Sessions
              </h3>
              <p className="text-xs text-zinc-400">
                Sign out across all devices and immediately invalidate active
                tokens.
              </p>
            </div>
          </div>

          <Button
            variant="flat"
            color="danger"
            size="sm"
            isLoading={isLoggingOutAll}
            isDisabled={isLoggingOut}
            onClick={handleLogoutAll}
            startContent={
              !isLoggingOutAll && (
                <HiOutlineShieldExclamation className="text-base" />
              )
            }
            className="sm:w-auto w-full rounded-xl font-semibold px-4 h-9 flex-shrink-0"
          >
            {isLoggingOutAll
              ? "Invalidating..."
              : "Sign Out Everywhere"}
          </Button>
        </div>
      </div>
    </section>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { User } from "@/app/common/interface";
import { PlanBadge } from "@/app/components/PlanBadge";

export default function UserDetailsClient({ userId }: { userId: string }) {
  const router = useRouter();
  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [switching, setSwitching] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadUser() {
      try {
        const res = await fetch(
          `/api/user?id=${encodeURIComponent(userId)}`,
          {
            cache: "no-store",
            signal: controller.signal,
          },
        );
        const data = await res.json();

        if (res.ok && data.user) {
          setUser(data.user);
          setErrorMessage("");
        } else {
          setUser(null);
          setErrorMessage(data.error || "User not found");
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setErrorMessage("Failed to fetch user details");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadUser();

    return () => {
      controller.abort();
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
        redirectTimerRef.current = null;
      }
      setUser(null);
      setLoading(true);
      setStatusMessage("");
      setErrorMessage("");
      setSwitching(false);
    };
  }, [userId]);

  const handleSwitchPlan = async () => {
    if (!user || switching) return;

    const targetIsPrePaid = !user.isPrePaid;
    const targetLabel = targetIsPrePaid ? "Prepaid" : "Postpaid";

    setSwitching(true);
    setStatusMessage("");
    setErrorMessage("");

    try {
      const res = await fetch("/api/switch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.userId,
          isPrePaid: targetIsPrePaid,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setUser(data.result ?? { ...user, isPrePaid: targetIsPrePaid });
        setStatusMessage(
          `Switched to ${targetLabel} successfully! Redirecting to home...`,
        );
        redirectTimerRef.current = setTimeout(() => {
          setStatusMessage("");
          setErrorMessage("");
          router.push("/");
        }, 1500);
      } else {
        setErrorMessage(data.error || `Failed to switch to ${targetLabel}`);
      }
    } catch {
      setErrorMessage(`Failed to switch to ${targetLabel}`);
    } finally {
      setSwitching(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-md p-8">
      <div className="mb-6">
        <Link
          href="/"
          className="text-sm font-medium text-gray-600 hover:text-gray-900"
        >
          &larr; Back to Customers
        </Link>
        <h1 className="mt-2 text-xl font-semibold text-gray-900">
          Customer Details
        </h1>
      </div>

      {loading ? (
        <p className="text-sm text-gray-600">Loading user...</p>
      ) : user ? (
        <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700">
              User ID
            </label>
            <input
              type="number"
              value={user.userId}
              readOnly
              className="w-full rounded border border-gray-300 bg-gray-50 px-3 py-2 text-sm text-gray-900"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700">
              Name
            </label>
            <input
              type="text"
              value={user.name}
              readOnly
              className="w-full rounded border border-gray-300 bg-gray-50 px-3 py-2 text-sm text-gray-900"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700">
              Phone Number
            </label>
            <input
              type="text"
              value={user.phonenumber}
              readOnly
              className="w-full rounded border border-gray-300 bg-gray-50 px-3 py-2 text-sm text-gray-900"
            />
          </div>

          <div className="flex items-center justify-between rounded border border-gray-200 px-3 py-2 text-sm">
            <span className="text-gray-700">Plan Type</span>
            <PlanBadge isPrePaid={user.isPrePaid} />
          </div>

          <button
            type="button"
            onClick={handleSwitchPlan}
            disabled={switching}
            className="w-full rounded bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-400"
          >
            {switching
              ? "Switching..."
              : user.isPrePaid
                ? "Switch to Postpaid"
                : "Switch to Prepaid"}
          </button>
        </form>
      ) : null}

      {statusMessage && (
        <p className="mt-4 rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          {statusMessage}
        </p>
      )}

      {errorMessage && (
        <p className="mt-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {errorMessage}
        </p>
      )}
    </main>
  );
}

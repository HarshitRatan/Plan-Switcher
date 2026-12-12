"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { User } from "@/app/common/interface";
import { PlanBadge } from "@/app/components/PlanBadge";

export default function Home() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadUsers() {
      try {
        const res = await fetch("/api/user", {
          cache: "no-store",
          signal: controller.signal,
        });
        const data = await res.json();

        if (!res.ok) {
          setError(data.error || "Failed to load users");
          return;
        }

        setUsers(data.allusers ?? []);
        setError("");
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setError("Failed to fetch users");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadUsers();

    return () => {
      controller.abort();
    };
  }, []);

  const navigateToUser = (userId: number) => {
    router.push(`/user/${userId}`);
  };

  return (
    <main className="mx-auto w-full max-w-3xl p-8">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-gray-900">Customers</h1>
        <p className="mt-1 text-sm text-gray-600">
          Select a customer row to view details and manage their plan.
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-gray-600">Loading users...</p>
      ) : error ? (
        <p className="rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      ) : users.length === 0 ? (
        <p className="text-sm text-gray-600">No users found.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-xs font-medium uppercase text-gray-600">
              <tr>
                <th className="px-4 py-3">User ID</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Phone Number</th>
                <th className="px-4 py-3">Plan Type</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {users.map((user) => (
                <tr
                  key={user.userId}
                  tabIndex={0}
                  onClick={() => navigateToUser(user.userId)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      navigateToUser(user.userId);
                    }
                  }}
                  className="cursor-pointer transition-colors hover:bg-gray-50 focus:bg-gray-50 focus:outline-none"
                >
                  <td className="px-4 py-3 font-medium text-gray-900">
                    {user.userId}
                  </td>
                  <td className="px-4 py-3 text-gray-800">{user.name}</td>
                  <td className="px-4 py-3 text-gray-600">
                    {user.phonenumber}
                  </td>
                  <td className="px-4 py-3">
                    <PlanBadge isPrePaid={user.isPrePaid} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}

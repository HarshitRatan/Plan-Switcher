import { Suspense } from "react";
import UserDetailsClient from "./UserDetailsClient";

async function UserDetailsLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <UserDetailsClient userId={id} />;
}

export default function UserDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-md p-8 text-sm text-gray-600">
          Loading user...
        </main>
      }
    >
      <UserDetailsLoader params={params} />
    </Suspense>
  );
}

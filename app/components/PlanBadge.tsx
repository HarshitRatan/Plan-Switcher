export function PlanBadge({ isPrePaid }: { isPrePaid: boolean }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
        isPrePaid
          ? "bg-amber-100 text-amber-800"
          : "bg-emerald-100 text-emerald-800"
      }`}
    >
      {isPrePaid ? "Prepaid Customer" : "Postpaid Customer"}
    </span>
  );
}

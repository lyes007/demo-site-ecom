"use client";

import { useState } from "react";

export type Field = {
  name: string;
  label: string;
  type?: "text" | "email" | "password" | "textarea";
  autoComplete?: string;
};

type Result = { ok: boolean; message: string; errors?: Record<string, string> };

/** Small form that POSTs its fields as JSON and shows the API's message. */
export function JsonForm({
  action,
  fields,
  submitLabel,
}: {
  action: string;
  fields: Field[];
  submitLabel: string;
}) {
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    setPending(true);
    setResult(null);
    try {
      const res = await fetch(action, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (res.ok) {
        setResult({ ok: true, message: data.message ?? "Done." });
        form.reset();
      } else {
        setResult({ ok: false, message: data.error ?? "Request failed.", errors: data.errors });
      }
    } catch {
      setResult({ ok: false, message: "Request failed. Please try again." });
    } finally {
      setPending(false);
    }
  }

  const inputClass =
    "mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 outline-none focus:border-stone-600";

  return (
    <form onSubmit={onSubmit} className="max-w-md space-y-4" noValidate>
      {fields.map((f) => (
        <label key={f.name} className="block text-sm font-medium">
          {f.label}
          {f.type === "textarea" ? (
            <textarea name={f.name} rows={5} className={inputClass} />
          ) : (
            <input
              name={f.name}
              type={f.type ?? "text"}
              autoComplete={f.autoComplete}
              className={inputClass}
            />
          )}
          {result?.errors?.[f.name] && (
            <span className="mt-1 block text-xs font-normal text-red-600">
              {result.errors[f.name]}
            </span>
          )}
        </label>
      ))}
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-stone-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-stone-700 disabled:opacity-50"
      >
        {pending ? "Sending…" : submitLabel}
      </button>
      {result && (
        <p className={result.ok ? "text-sm text-green-700" : "text-sm text-red-600"}>
          {result.message}
        </p>
      )}
    </form>
  );
}

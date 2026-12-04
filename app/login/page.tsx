import type { Metadata } from "next";
import { JsonForm } from "@/components/JsonForm";

export const metadata: Metadata = { title: "Login" };

export default function LoginPage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold">Demo login</h1>
      <p className="mb-6 mt-2 text-sm text-stone-600">
        Dummy accounts only. Try <code className="font-mono">demo</code> /{" "}
        <code className="font-mono">demo1234</code>. Never enter a real password here.
      </p>
      <JsonForm
        action="/api/login"
        submitLabel="Sign in"
        fields={[
          { name: "username", label: "Username", autoComplete: "off" },
          { name: "password", label: "Password", type: "password", autoComplete: "off" },
        ]}
      />
    </div>
  );
}

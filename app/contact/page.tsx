import type { Metadata } from "next";
import { JsonForm } from "@/components/JsonForm";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold">Contact us</h1>
      <p className="mb-6 mt-2 text-sm text-stone-600">
        This is a demo form: please use dummy information. Messages are not stored.
      </p>
      <JsonForm
        action="/api/contact"
        submitLabel="Send message"
        fields={[
          { name: "name", label: "Name", autoComplete: "off" },
          { name: "email", label: "Email", type: "email", autoComplete: "off" },
          { name: "message", label: "Message", type: "textarea" },
        ]}
      />
    </div>
  );
}

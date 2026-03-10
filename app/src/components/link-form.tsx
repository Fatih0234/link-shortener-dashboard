"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { CreateLinkInput, UpdateLinkInput } from "@/lib/validations";

interface LinkFormProps {
  mode: "create";
  defaultValues?: Partial<CreateLinkInput>;
}
interface EditLinkFormProps {
  mode: "edit";
  linkId: string;
  defaultValues?: Partial<UpdateLinkInput>;
}

type Props = LinkFormProps | EditLinkFormProps;

function Field({
  label,
  error,
  children,
  hint,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-zinc-700">{label}</label>
      {children}
      {hint && !error && <p className="text-xs text-zinc-400">{hint}</p>}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

function inputClass(hasError: boolean) {
  return `w-full rounded-xl border ${hasError ? "border-red-400 focus:border-red-500 focus:ring-red-200" : "border-zinc-200 focus:border-zinc-400 focus:ring-zinc-200"} bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2`;
}

export default function LinkForm(props: Props) {
  const router = useRouter();

  const dv = props.defaultValues ?? {};
  const [destinationUrl, setDestinationUrl] = useState(dv.destinationUrl ?? "");
  const [slug, setSlug] = useState(dv.slug ?? "");
  const [title, setTitle] = useState(dv.title ?? "");
  const [expiresAt, setExpiresAt] = useState(
    dv.expiresAt ? dv.expiresAt.slice(0, 16) : "",
  );
  const [tagsInput, setTagsInput] = useState(
    (dv.tags ?? []).join(", "),
  );

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  function parseTags(raw: string): string[] {
    return raw
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
  }

  function validate(): boolean {
    const errs: Record<string, string> = {};

    if (!destinationUrl.trim()) {
      errs.destinationUrl = "Destination URL is required.";
    } else {
      try {
        new URL(destinationUrl.trim());
      } catch {
        errs.destinationUrl = "Must be a valid URL (include https://).";
      }
    }

    if (slug.trim() && !/^[a-z0-9-]{3,64}$/.test(slug.trim())) {
      errs.slug =
        "Slug must be 3–64 characters: lowercase letters, numbers, and hyphens only.";
    }

    if (title.trim().length > 255) {
      errs.title = "Title must be 255 characters or fewer.";
    }

    const tagList = parseTags(tagsInput);
    if (tagList.length > 10) {
      errs.tags = "You can add at most 10 tags.";
    } else if (tagList.some((t) => t.length > 50)) {
      errs.tags = "Each tag must be 50 characters or fewer.";
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setServerError(null);

    const body: Record<string, unknown> = {
      destinationUrl: destinationUrl.trim(),
    };
    if (slug.trim()) body.slug = slug.trim();
    if (title.trim()) body.title = title.trim();
    if (expiresAt) body.expiresAt = new Date(expiresAt).toISOString();
    const tagList = parseTags(tagsInput);
    if (tagList.length > 0) body.tags = tagList;

    try {
      let res: Response;
      if (props.mode === "create") {
        res = await fetch("/api/links", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
      } else {
        res = await fetch(`/api/links/${props.linkId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
      }

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setServerError(
          (data as { error?: string }).error ?? `Request failed (${res.status})`,
        );
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setServerError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const isEdit = props.mode === "edit";

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-5" noValidate>
      {serverError && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {serverError}
        </div>
      )}

      <Field label="Destination URL *" error={errors.destinationUrl}>
        <input
          type="url"
          placeholder="https://example.com/long-url"
          value={destinationUrl}
          onChange={(e) => setDestinationUrl(e.target.value)}
          className={inputClass(!!errors.destinationUrl)}
          aria-invalid={!!errors.destinationUrl}
          autoFocus={!isEdit}
          required
        />
      </Field>

      <Field
        label="Custom slug"
        error={errors.slug}
        hint="Leave blank to auto-generate. Only lowercase letters, numbers, and hyphens."
      >
        <div className="flex items-center gap-2">
          <span className="shrink-0 text-sm text-zinc-400">your-domain.com/</span>
          <input
            type="text"
            placeholder="my-link"
            value={slug}
            onChange={(e) => setSlug(e.target.value.toLowerCase())}
            className={inputClass(!!errors.slug)}
            aria-invalid={!!errors.slug}
            pattern="[a-z0-9-]+"
          />
        </div>
      </Field>

      <Field label="Title" error={errors.title} hint="Optional label shown in the dashboard.">
        <input
          type="text"
          placeholder="My link title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className={inputClass(!!errors.title)}
          aria-invalid={!!errors.title}
          maxLength={255}
        />
      </Field>

      <Field label="Expires at" hint="Optional. Leave blank for no expiry.">
        <input
          type="datetime-local"
          value={expiresAt}
          onChange={(e) => setExpiresAt(e.target.value)}
          className={inputClass(false)}
          min={new Date().toISOString().slice(0, 16)}
        />
      </Field>

      <Field
        label="Tags"
        error={errors.tags}
        hint="Comma-separated, e.g. marketing, launch. Up to 10 tags."
      >
        <input
          type="text"
          placeholder="marketing, launch, q1"
          value={tagsInput}
          onChange={(e) => setTagsInput(e.target.value)}
          className={inputClass(!!errors.tags)}
          aria-invalid={!!errors.tags}
        />
      </Field>

      <div className="flex items-center justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-xl border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-300"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-xl bg-zinc-900 px-5 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-zinc-400"
        >
          {submitting ? (isEdit ? "Saving…" : "Creating…") : isEdit ? "Save changes" : "Create link"}
        </button>
      </div>
    </form>
  );
}

"use client";

import LinkForm from "@/components/link-form";
import type { UpdateLinkInput } from "@/lib/validations";

interface Props {
  linkId: string;
  defaultValues?: Partial<UpdateLinkInput>;
}

export default function EditLinkForm({ linkId, defaultValues }: Props) {
  return <LinkForm mode="edit" linkId={linkId} defaultValues={defaultValues} />;
}

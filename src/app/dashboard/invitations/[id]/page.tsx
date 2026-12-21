import { redirect } from "next/navigation";

type Props = { params: Promise<{ id: string }> };

/** Editing now happens in the builder. */
export default async function EditInvitationRedirect({ params }: Props) {
  const { id } = await params;
  redirect(`/create?id=${encodeURIComponent(id)}&step=couple`);
}

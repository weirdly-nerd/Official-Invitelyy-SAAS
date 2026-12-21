import { redirect } from "next/navigation";

type Props = { searchParams: Promise<{ template?: string }> };

export default async function NewInvitationRedirect({ searchParams }: Props) {
  const { template } = await searchParams;
  redirect(template ? `/create?template=${encodeURIComponent(template)}` : "/create");
}

import Link from "next/link";

export default function InvitationNotFound() {
  return (
    <main className="paper grid min-h-[100svh] place-items-center px-6 text-center">
      <div className="max-w-[440px]">
        <p className="eyebrow">Invitation unavailable</p>
        <h1 className="display mt-4 text-[44px]">This invitation isn&apos;t available right now.</h1>
        <p className="lede mt-4">
          The couple may have unpublished it or changed the link. If you were sent this by a friend, ask them for the latest link.
        </p>
        <Link href="/" className="btn btn-outline mt-8">
          Visit Invitelyy
        </Link>
      </div>
    </main>
  );
}

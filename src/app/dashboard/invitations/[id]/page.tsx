"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { startCheckout } from "@/lib/checkout";
import { getTemplateById } from "@/lib/templates";

interface Invitation {
  _id: string;
  slug: string;
  templateId: string;
  status: string;
  brideFirstName: string;
  brideLastName: string;
  groomFirstName: string;
  groomLastName: string;
  weddingDate: string;
  story: string;
  events: { name: string; date: string; time: string; venue: string; venueAddress: string; mapUrl?: string }[];
  visitCount: number;
  showRsvp: boolean;
  showWishesWall: boolean;
  showScratchReveal: boolean;
  showCountdown: boolean;
  showMap: boolean;
  customMessage: string;
  createdAt: string;
  publishedAt?: string;
}

interface Rsvp {
  _id: string;
  guestName: string;
  phone: string;
  email: string;
  attending: string;
  guestCount: number;
  message: string;
  createdAt: string;
}

interface Wish {
  _id: string;
  name: string;
  message: string;
  approved: boolean;
  createdAt: string;
}

export default function InvitationDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [invitation, setInvitation] = useState<Invitation | null>(null);
  const [payError, setPayError] = useState("");
  const [rsvps, setRsvps] = useState<Rsvp[]>([]);
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"overview" | "guests" | "wishes">("overview");
  const [publishing, setPublishing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!id) return;
    Promise.all([
      fetch(`/api/invitations/${id}`).then((r) => r.json()),
      fetch(`/api/invitations/${id}/rsvp`).then((r) => r.json()),
      fetch(`/api/invitations/${id}/wishes?owner=true`).then((r) => r.json()),
    ])
      .then(([invData, rsvpData, wishData]) => {
        setInvitation(invData.invitation);
        setRsvps(rsvpData.rsvps || []);
        setWishes(wishData.wishes || []);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handlePublish = async () => {
    if (!invitation) return;
    setPayError("");
    setPublishing(true);
    await startCheckout({
      templateId: invitation.templateId,
      invitationId: invitation._id,
      userName: user?.name,
      userEmail: user?.email,
      onSuccess: () => {
        setInvitation((prev) => (prev ? { ...prev, status: "live" } : null));
        setPublishing(false);
      },
      onError: (msg) => {
        setPayError(msg);
        setPublishing(false);
      },
    });
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this invitation?")) return;
    setDeleting(true);
    await fetch(`/api/invitations/${id}`, { method: "DELETE" });
    router.push("/dashboard/invitations");
  };

  const copyLink = () => {
    navigator.clipboard.writeText(invUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-7 h-7 border-[3px] border-maroon/20 border-t-maroon rounded-full animate-spin" />
      </div>
    );
  }

  if (!invitation) {
    return (
      <div className="text-center py-16">
        <h2 className="text-[17px] font-semibold text-ink">Invitation not found</h2>
        <Link href="/dashboard/invitations" className="text-maroon text-[13px] hover:underline mt-2 inline-block">
          Back to invitations
        </Link>
      </div>
    );
  }

  const invUrl = `${window.location.origin}/invite/${invitation.slug}`;
  const attendingCount = rsvps.filter((r) => r.attending === "yes").reduce((acc, r) => acc + r.guestCount, 0);
  const notAttending = rsvps.filter((r) => r.attending === "no").length;
  const templateInfo = getTemplateById(invitation.templateId);

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-7">
        <div>
          <Link href="/dashboard/invitations" className="text-[12px] text-ink/40 hover:text-maroon mb-2 inline-block">
            ← Back to invitations
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-[22px] font-semibold text-ink">
              {invitation.brideFirstName} & {invitation.groomFirstName}
            </h1>
            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium ${
              invitation.status === "live" ? "bg-emerald-50 text-emerald-600" : invitation.status === "expired" ? "bg-red-50 text-red-500" : "bg-amber-50 text-amber-600"
            }`}>
              {invitation.status}
            </span>
          </div>
          <p className="text-ink/40 text-[13px] mt-0.5">{invitation.slug}.invitelyy.com</p>
          {payError && <p className="text-[12.5px] text-red-500 mt-2">{payError}</p>}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {invitation.status === "draft" && (
            <button onClick={handlePublish} disabled={publishing} className="px-4 py-2 rounded-xl bg-maroon text-white text-[12.5px] font-semibold hover:bg-maroon-deep transition-colors disabled:opacity-40">
              {publishing ? "Processing..." : `Go Live — ₹${templateInfo?.price ?? 2000}`}
            </button>
          )}
          {invitation.status === "live" && (
            <button onClick={copyLink} className="px-4 py-2 rounded-xl border border-maroon/20 text-maroon text-[12.5px] font-medium hover:bg-maroon/5 transition-colors">
              {copied ? "Copied!" : "Copy Link"}
            </button>
          )}
          <button onClick={handleDelete} disabled={deleting} className="px-4 py-2 rounded-xl border border-red-100 text-red-400 text-[12.5px] font-medium hover:bg-red-50 hover:text-red-600 transition-colors disabled:opacity-40">
            Delete
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-7">
        {[
          { label: "Total Visits", value: invitation.visitCount, color: "text-blue-600", bg: "from-blue-50 to-indigo-50" },
          { label: "Attending", value: attendingCount, color: "text-emerald-600", bg: "from-emerald-50 to-green-50" },
          { label: "Declined", value: notAttending, color: "text-red-500", bg: "from-red-50 to-rose-50" },
          { label: "Wishes", value: wishes.length, color: "text-purple-600", bg: "from-purple-50 to-violet-50" },
        ].map((s) => (
          <div key={s.label} className={`bg-gradient-to-br ${s.bg} rounded-2xl p-4 border border-ink/[0.03]`}>
            <p className="text-[11px] text-ink/45 font-medium uppercase tracking-wider">{s.label}</p>
            <p className={`text-[26px] font-bold ${s.color} mt-1`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Share Banner */}
      {invitation.status === "live" && (
        <div className="bg-gradient-to-r from-emerald-50 to-green-50 rounded-2xl p-5 border border-emerald-100 mb-7">
          <p className="text-[13px] font-medium text-emerald-700 mb-2">Share with your guests</p>
          <div className="flex items-center gap-2">
            <input type="text" readOnly value={invUrl} className="flex-1 px-3 py-2 rounded-lg bg-white border border-emerald-200 text-[12.5px] text-ink" />
            <button onClick={copyLink} className="px-3.5 py-2 rounded-lg bg-emerald-600 text-white text-[12px] font-medium hover:bg-emerald-700 shrink-0">
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(`You're invited to our wedding!\n${invUrl}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block mt-3 px-3.5 py-1.5 rounded-lg bg-[#25D366] text-white text-[11.5px] font-medium hover:bg-[#20BD5A]"
          >
            Share on WhatsApp
          </a>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-0.5 bg-ink/[0.04] rounded-xl p-0.5 mb-5 w-fit">
        {(["overview", "guests", "wishes"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-[10px] text-[12.5px] font-medium capitalize transition-all ${
              tab === t ? "bg-white text-ink shadow-sm" : "text-ink/40 hover:text-ink/60"
            }`}
          >
            {t} {t === "guests" && `(${rsvps.length})`} {t === "wishes" && `(${wishes.length})`}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="bg-white rounded-2xl border border-ink/[0.06] overflow-hidden">
        {tab === "overview" && (
          <div className="p-6 space-y-5">
            <div>
              <h3 className="text-[14px] font-semibold text-ink mb-3">Invitation Details</h3>
              <div className="grid grid-cols-2 gap-3 text-[13px]">
                <div className="p-3 rounded-xl bg-ink/[0.02]">
                  <span className="text-ink/40 text-[11.5px]">Template</span>
                  <p className="font-medium text-ink mt-0.5">{templateInfo?.name || invitation.templateId}</p>
                </div>
                <div className="p-3 rounded-xl bg-ink/[0.02]">
                  <span className="text-ink/40 text-[11.5px]">Wedding Date</span>
                  <p className="font-medium text-ink mt-0.5">
                    {invitation.weddingDate
                      ? new Date(invitation.weddingDate).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })
                      : "Not set"}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-ink/[0.02]">
                  <span className="text-ink/40 text-[11.5px]">Bride</span>
                  <p className="font-medium text-ink mt-0.5">{invitation.brideFirstName} {invitation.brideLastName}</p>
                </div>
                <div className="p-3 rounded-xl bg-ink/[0.02]">
                  <span className="text-ink/40 text-[11.5px]">Groom</span>
                  <p className="font-medium text-ink mt-0.5">{invitation.groomFirstName} {invitation.groomLastName}</p>
                </div>
              </div>
            </div>
            {invitation.events.length > 0 && (
              <div>
                <h3 className="text-[14px] font-semibold text-ink mb-3">Events</h3>
                <div className="space-y-2">
                  {invitation.events.map((event, i) => (
                    <div key={i} className="p-3 bg-ink/[0.02] rounded-xl flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-maroon/10 flex items-center justify-center shrink-0">
                        <svg className="w-4 h-4 text-maroon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-[13px] font-medium text-ink">{event.name}</p>
                        <p className="text-[11.5px] text-ink/40 mt-0.5">
                          {event.date && new Date(event.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                          {event.time && ` at ${event.time}`}
                          {event.venue && ` · ${event.venue}`}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {tab === "guests" && (
          <div>
            {rsvps.length === 0 ? (
              <div className="p-14 text-center">
                <p className="text-ink/40 text-[13px]">No RSVPs yet. Share your invitation link to start collecting responses.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-[13px]">
                  <thead>
                    <tr className="border-b border-ink/[0.06]">
                      <th className="px-5 py-3 text-left font-medium text-ink/40 text-[11.5px] uppercase tracking-wider">Guest</th>
                      <th className="px-5 py-3 text-left font-medium text-ink/40 text-[11.5px] uppercase tracking-wider">Status</th>
                      <th className="px-5 py-3 text-left font-medium text-ink/40 text-[11.5px] uppercase tracking-wider">Count</th>
                      <th className="px-5 py-3 text-left font-medium text-ink/40 text-[11.5px] uppercase tracking-wider">Contact</th>
                      <th className="px-5 py-3 text-left font-medium text-ink/40 text-[11.5px] uppercase tracking-wider">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink/[0.04]">
                    {rsvps.map((rsvp) => (
                      <tr key={rsvp._id} className="hover:bg-ink/[0.02]">
                        <td className="px-5 py-3 font-medium text-ink">{rsvp.guestName}</td>
                        <td className="px-5 py-3">
                          <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
                            rsvp.attending === "yes" ? "bg-emerald-50 text-emerald-600" : rsvp.attending === "no" ? "bg-red-50 text-red-500" : "bg-amber-50 text-amber-600"
                          }`}>
                            {rsvp.attending}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-ink/50">{rsvp.guestCount}</td>
                        <td className="px-5 py-3 text-ink/50">{rsvp.phone || rsvp.email || "—"}</td>
                        <td className="px-5 py-3 text-ink/35">{new Date(rsvp.createdAt).toLocaleDateString("en-IN")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === "wishes" && (
          <div>
            {wishes.length === 0 ? (
              <div className="p-14 text-center">
                <p className="text-ink/40 text-[13px]">No wishes yet. Guests can leave wishes on your live invitation page.</p>
              </div>
            ) : (
              <div className="divide-y divide-ink/[0.04]">
                {wishes.map((wish) => (
                  <div key={wish._id} className="p-5">
                    <div className="flex items-center justify-between mb-1.5">
                      <p className="text-[13px] font-medium text-ink">{wish.name}</p>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${wish.approved ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"}`}>
                        {wish.approved ? "Approved" : "Pending"}
                      </span>
                    </div>
                    <p className="text-[12.5px] text-ink/55 italic">&ldquo;{wish.message}&rdquo;</p>
                    <p className="text-[11px] text-ink/30 mt-2">{new Date(wish.createdAt).toLocaleDateString("en-IN")}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

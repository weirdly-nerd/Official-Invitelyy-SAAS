import type { Metadata } from "next";
import RsvpTable from "@/components/dashboard/RsvpTable";

export const metadata: Metadata = { title: "RSVP responses", robots: { index: false } };

type Props = { searchParams: Promise<{ invitation?: string }> };

export default async function RsvpsPage({ searchParams }: Props) {
  const { invitation } = await searchParams;
  return (
    <div>
      <p className="eyebrow">Guests</p>
      <h1 className="display mt-3 text-[clamp(38px,5vw,56px)]">RSVP responses</h1>
      <p className="lede mt-2 max-w-[560px]">Everyone who has replied, with their numbers, contact details and notes. Export to a spreadsheet for your caterer or planner.</p>
      <div className="mt-10">
        <RsvpTable initialId={invitation} />
      </div>
    </div>
  );
}

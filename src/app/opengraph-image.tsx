import { OG_SIZE, ogCard } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Invitelyy — digital wedding invitations, beautifully personal";

export default function Image() {
  return ogCard({
    eyebrow: "Your story, beautifully invited",
    title: "Some moments deserve more than an invitation.",
    subtitle: "Digital wedding invitations · Invitelyy",
  });
}

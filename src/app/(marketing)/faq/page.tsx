import { Metadata } from "next";
import FAQAccordion from "@/components/marketing/FAQAccordion";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Frequently asked questions about Invitelyy digital wedding invitations.",
};

const faqs = [
  {
    q: "Do guests need an app?",
    a: "No. Your invitation is a regular webpage that opens from the WhatsApp link on any phone. No app download needed.",
  },
  {
    q: "Do I get a video and PDF?",
    a: "Yes! Every invitation is 3-in-1. You get a website, a 30-second video, and a PDF — all downloadable from your dashboard at no extra cost once your invitation is live.",
  },
  {
    q: "Can I change the template after publishing?",
    a: "Yes, you can switch templates anytime. All your content (story, events, photos) carries over to the new template.",
  },
  {
    q: "What happens when the plan expires?",
    a: "After your plan expires, there's a 7-day grace period. After that, your invitation shows a 'thank you' page with a one-click renew option.",
  },
  {
    q: "Is scratch-to-reveal on all plans?",
    a: "Yes! The scratch reveal feature is included on all plans, including the free 7-day preview.",
  },
  {
    q: "Can I use my own domain?",
    a: "Custom domains are available on our Business plans. On the Single plan, your invitation lives on yourname.invitelyy.com.",
  },
  {
    q: "What about refunds?",
    a: "If you haven't gone live, you can get a full refund within 24 hours of payment. After going live and sharing, invitations are non-refundable. See our Refund Policy for full details.",
  },
  {
    q: "How many photos can I add?",
    a: "You can add up to 30 photos to your invitation, plus unlimited events with venue details and maps.",
  },
  {
    q: "Is my data safe?",
    a: "Yes. We use HTTPS everywhere, hash all passwords, and never store payment card details. Guest RSVPs are visible only to you. See our Privacy Policy for full details.",
  },
];

export default function FAQPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center mb-12">
        <h1 className="text-3xl md:text-5xl font-bold text-foreground">
          Frequently asked questions
        </h1>
        <p className="mt-4 text-lg text-foreground/60">
          Everything you need to know about Invitelyy
        </p>
      </div>
      <FAQAccordion faqs={faqs} />
    </div>
  );
}

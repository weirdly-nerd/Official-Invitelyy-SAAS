import { Metadata } from "next";
import { templates, TEMPLATE_CATEGORIES } from "@/lib/templates";
import TemplateGrid from "@/components/marketing/TemplateGrid";

export const metadata: Metadata = {
  title: "Templates",
  description: "Browse our collection of handcrafted digital wedding invitation templates.",
};

export default function TemplatesPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center mb-12">
        <h1 className="text-3xl md:text-5xl font-bold text-foreground">
          Step into our theme collection
        </h1>
        <p className="mt-4 text-lg text-foreground/60">
          Every template is a full scrolling invitation — pick one, fill in your details, and go live
        </p>
      </div>
      <TemplateGrid templates={templates} categories={[...TEMPLATE_CATEGORIES]} />
    </div>
  );
}

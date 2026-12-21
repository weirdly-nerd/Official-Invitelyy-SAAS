import TemplateCover from "@/components/invite/TemplateCover";
import Wordmark from "@/components/ui/Wordmark";
import { getTemplate } from "@/lib/invite/repository";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const template = await getTemplate("garden-of-forever");
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_minmax(420px,0.9fr)]">
      <div className="flex flex-col px-6 py-6 sm:px-12">
        <Wordmark className="w-fit" />
        <main id="main" className="flex flex-1 items-center py-14">
          {children}
        </main>
      </div>
      <aside className="paper relative hidden items-center justify-center overflow-hidden border-l border-line bg-beige lg:flex" aria-hidden="true">
        {template && (
          <div className="w-[340px] rotate-[2deg] overflow-hidden rounded-[4px] shadow-[0_40px_80px_-40px_rgba(53,43,39,.55)]">
            <TemplateCover template={template} />
          </div>
        )}
        <p className="absolute bottom-10 font-script text-[30px] text-charcoal">Your invitation. Your story. Your way.</p>
      </aside>
    </div>
  );
}

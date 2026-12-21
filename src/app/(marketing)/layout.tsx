import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <main className="flex-1 overflow-x-clip pt-[74px]">{children}</main>
      <Footer />
    </>
  );
}

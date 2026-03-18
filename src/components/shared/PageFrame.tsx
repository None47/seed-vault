import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";

export function PublicPageFrame({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <main>{children}</main>
      <Footer />
    </>
  );
}

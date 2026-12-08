import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import StoreSection from "@/components/StoreSection";
import ReviewSection from "@/components/ReviewSection";
import ContactFooter from "@/components/ContactFooter";
import { getProducts, type Product } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let initialProducts: Product[] = [];
  let initialError: string | null = null;

  try {
    initialProducts = await getProducts();
  } catch (error) {
    initialError =
      error instanceof Error
        ? error.message
        : "Tidak dapat terhubung ke database PostgreSQL.";
  }

  return (
    <div className="min-h-screen bg-[#FFFBF7] text-[#2F1B22]">
      <Navbar />
      <main>
        <HeroSection />
        <StoreSection
          initialProducts={initialProducts}
          initialError={initialError}
        />
        <ReviewSection />
      </main>
      <ContactFooter />
    </div>
  );
}

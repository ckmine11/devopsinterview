import Navbar from "@/components/Navbar";
import Hero from "@/components/landing/Hero";
import Stats from "@/components/landing/Stats";
import Topics from "@/components/landing/Topics";
import PreviewQuestions from "@/components/landing/PreviewQuestions";
import WhyBuy from "@/components/landing/WhyBuy";
import Testimonials from "@/components/landing/Testimonials";
import FAQ from "@/components/landing/FAQ";
import Footer from "@/components/Footer";
import StickyBuyButton from "@/components/StickyBuyButton";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#07070f] overflow-x-hidden">
      <Navbar />
      <Hero />
      <Stats />
      <Topics />
      <PreviewQuestions />
      <WhyBuy />
      <Testimonials />
      <FAQ />
      <Footer />
      <StickyBuyButton />
    </main>
  );
}

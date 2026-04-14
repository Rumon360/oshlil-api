import Navbar from "@/components/navbar";
import Hero from "@/components/hero";
import Playground from "@/components/playground";
import HowItWorks from "@/components/how-it-works";
import ApiReference from "@/components/api-reference";
import QuickStart from "@/components/quick-start";
import Footer from "@/components/footer";

export default function Home() {
  return (
    <main>
      <Navbar />
      <Hero />
      <Playground />
      <HowItWorks />
      <ApiReference />
      <QuickStart />
      <Footer />
    </main>
  );
}

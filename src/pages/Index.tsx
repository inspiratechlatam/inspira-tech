import React from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import PorQue from "@/components/PorQue";
import Program from "@/components/Program";
import ContentSection from "@/components/ContentSection";
import WhatsAppButton from "@/components/WhatsAppButton";
import Audiencias from "@/components/Audiencias";
import Comunidad from "@/components/Comunidad";
import Testimonials from "@/components/Testimonials";
import Team from "@/components/Team";
import FAQ from "@/components/FAQ";
import Pricing from "@/components/Pricing";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen">
      <Navbar />
      <Hero />
      <Comunidad />
      <Audiencias />
      <PorQue />
      <Program />
      <ContentSection />
      <Testimonials />
      <Team />
      <FAQ />
      <Pricing />
      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default Index;

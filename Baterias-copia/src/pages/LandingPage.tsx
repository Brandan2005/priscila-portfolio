import React from 'react';
import Navbar from '../components/navbar/Navbar';
import HeroSection from '../components/hero/HeroSection';
import CatalogSection from '../components/catalog/CatalogSection';
import ComparatorSection from '../components/comparator/ComparatorSection';
import MiddleBanner from '../components/banner/MiddleBanner';
import ReviewsSection from '../components/reviews/ReviewsSection';
import FAQSection from '../components/faq/FAQSection';
import ContactSection from '../components/contact/ContactSection';
import Footer from '../components/common/Footer';
import SEO from '../components/common/SEO';

const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen">
      <SEO 
        title="Bluetti ARG — Baterías Eléctricas Industriales y Generadores Solares" 
        description="Distribuidor oficial Bluetti ARG operado por Generadores La Red. Soluciones en baterías eléctricas industriales, para casas y departamentos, barcos, motorhomes y generadores solares portátiles." 
      />
      <Navbar />
      <main>
        <HeroSection />
        <CatalogSection />
        <MiddleBanner />
        <ComparatorSection />
        <ReviewsSection />
        <FAQSection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
};

export default LandingPage;


import React from 'react';
import Hero from '../components/Hero';
import Services from '../components/Services';
import Process from '../components/Process';
import Projects from '../components/Projects';
import Pricing from '../components/Pricing';
import ContactForm from '../components/ContactForm';
import Footer from '../components/Footer';

export default function LandingPage({ onOpenChat }) {
  return (
    <>
      <main>
        <Hero onOpenChat={onOpenChat} />
        <Services onConsult={onOpenChat} />
        <Process />
        <Projects />
        <Pricing onConsult={onOpenChat} />
        <ContactForm />
      </main>
      <Footer />
    </>
  );
}

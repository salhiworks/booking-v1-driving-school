import { useState } from 'react';
import { Navbar } from '../components/public/Navbar';
import { Hero } from '../components/public/Hero';
import { Services } from '../components/public/Services';
import { About } from '../components/public/About';
import { HowItWorks } from '../components/public/HowItWorks';
import { Booking, BookingSummary } from '../components/public/Booking';
import { SuccessScreen } from '../components/public/SuccessScreen';
import { Footer } from '../components/public/Footer';
import { SupabaseSetupBanner } from '../components/ui/SupabaseSetupBanner';
import { usePublicData } from '../hooks/usePublicData';
import { Service } from '../types';

export function PublicSite() {
  const { services, businessHours, blockedDates, settings, loading, error, missingTables, isDemo, refresh } =
    usePublicData();
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [successData, setSuccessData] = useState<BookingSummary | null>(null);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectService = (service: Service) => {
    setSelectedService(service);
    setSuccessData(null);
    requestAnimationFrame(() => scrollTo('booking'));
  };

  const handleBookingComplete = (data: BookingSummary) => {
    setSuccessData(data);
    requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
  };

  return (
    <div className="relative min-h-screen bg-white">
      <Navbar brandName={settings?.business_name} />

      <main className="pt-16">
        {isDemo && (
          <div className="pt-5">
            <SupabaseSetupBanner variant="public" />
          </div>
        )}

        {successData ? (
          <SuccessScreen
            booking={successData}
            onBookAnother={() => {
              setSuccessData(null);
              setSelectedService(null);
              requestAnimationFrame(() => scrollTo('services'));
            }}
          />
        ) : (
          <>
            <Hero
              settings={settings}
              onBookClick={() => scrollTo('booking')}
              onLearnMore={() => scrollTo('services')}
            />
            <Services
              services={services}
              loading={loading}
              onSelectService={handleSelectService}
            />
            <HowItWorks />
            <About />
            <Booking
              services={services}
              businessHours={businessHours}
              blockedDates={blockedDates}
              settings={settings}
              initialService={selectedService}
              onBookingComplete={handleBookingComplete}
              loadError={error ? (missingTables ? 'missing' : 'error') : false}
              onRetryLoad={refresh}
            />
          </>
        )}
      </main>

      <Footer settings={settings} businessHours={businessHours} />
    </div>
  );
}

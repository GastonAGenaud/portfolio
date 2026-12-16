'use client';
import { usePersona } from '@/lib/hooks/use-persona';

import { Email, Footer, Navbar, Social } from '@/containers';

// Every page that uses the layout needs the translations (the navbar reads
// them); without this the 404 page showed raw keys such as "header.about".
import '@/locales/i18n';
import { MotionConfig } from 'framer-motion';

type Props = {
  children: React.ReactNode;
  className?: string;
};

const Layout = ({ children, className = '' }: Props) => {
  const { isCreative } = usePersona();

  return (
    // reducedMotion="user": visitors who ask their system for less motion get
    // the fades without the slides and scales.
    <MotionConfig reducedMotion="user">
      <Navbar />
      <main
        id="main"
        className={
          isCreative
            ? `w-full ${className}`
            : `mx-auto px-6 sm:px-8 md:px-28 lg:px-20 xl:px-0 max-w-screen-lg ${className}`
        }
      >
        {children}
      </main>
      {!isCreative && <Footer />}
      <Social />
      <Email />
    </MotionConfig>
  );
};

export default Layout;

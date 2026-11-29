import type { Metadata } from 'next';
import type { ReactNode } from 'react';

// contact/page.js is a client component, so it can't export metadata.
// Without this, it inherits the root canonical (the home page).
export const metadata: Metadata = {
  title: 'Contact | Gaston Genaud',
  alternates: { canonical: '/contact' },
};

const ContactLayout = ({ children }: { children: ReactNode }) => children;

export default ContactLayout;

import { sectionMeta } from '@/lib/site-meta';
export const generateMetadata = () => sectionMeta('/contact');
export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

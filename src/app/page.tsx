import { sectionMeta, StructuredData } from '@/lib/site-meta';

import DevHome from '@/containers/DevHome';
export const generateMetadata = () => sectionMeta('/');
export default function Home() {
  return (
    <>
      <StructuredData />
      <DevHome />
    </>
  );
}

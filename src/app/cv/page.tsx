import { sectionMeta } from '@/lib/site-meta';

import Content from '@/containers/Resume';
import Shell from '@/containers/SectionPage';
export const generateMetadata = () => sectionMeta('/cv');
export default function Page() {
  return (
    <Shell path="/cv">
      <Content />
    </Shell>
  );
}

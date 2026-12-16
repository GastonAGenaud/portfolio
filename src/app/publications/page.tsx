import { sectionMeta } from '@/lib/site-meta';

import Content from '@/containers/Publications';
import Shell from '@/containers/SectionPage';
export const generateMetadata = () => sectionMeta('/publications');
export default function Page() {
  return (
    <Shell path="/publications">
      <Content />
    </Shell>
  );
}

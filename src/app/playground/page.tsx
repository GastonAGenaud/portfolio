import { sectionMeta } from '@/lib/site-meta';

import Playground from '@/containers/Playground';
import Shell from '@/containers/SectionPage';
export const generateMetadata = () => sectionMeta('/playground');
export default function Page() {
  return (
    <Shell path="/playground">
      <Playground />
    </Shell>
  );
}

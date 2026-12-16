import { sectionMeta } from '@/lib/site-meta';

import Shell from '@/containers/SectionPage';
import Content from '@/containers/Work';
export const generateMetadata = () => sectionMeta('/projects');
export default function Page() {
  return (
    <Shell path="/projects">
      <Content />
    </Shell>
  );
}

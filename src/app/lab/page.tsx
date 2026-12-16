import { sectionMeta } from '@/lib/site-meta';

import Content from '@/containers/Lab';
import Shell from '@/containers/SectionPage';
export const generateMetadata = () => sectionMeta('/lab');
export default function Page() {
  return (
    <Shell path="/lab">
      <Content />
    </Shell>
  );
}

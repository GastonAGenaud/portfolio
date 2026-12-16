import { sectionMeta } from '@/lib/site-meta';

import Content from '@/containers/creative/CreativeHome';
import Shell from '@/containers/layout/Layout';
export const generateMetadata = () => sectionMeta('/studio');
export default function Page() {
  return (
    <Shell>
      <Content />
    </Shell>
  );
}

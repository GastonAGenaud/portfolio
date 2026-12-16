import { sectionMeta } from '@/lib/site-meta';

import Shell from '@/containers/layout/Layout';
import Content from '@/containers/services/ServicesHome';
export const generateMetadata = () => sectionMeta('/servicios');
export default function Page() {
  return (
    <Shell>
      <Content />
    </Shell>
  );
}

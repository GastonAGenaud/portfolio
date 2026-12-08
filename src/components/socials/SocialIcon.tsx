import { SocialLinkType } from '@/lib/types';

import SocialLink from './SocialLink';
import { Icon } from '@iconify/react';

const SocialIcon = ({ icon, url, name }: SocialLinkType) => {
  return (
    <li>
      <SocialLink href={url} aria-label={name} title={name}>
        <Icon icon={icon} width={24} height={24} aria-hidden="true" />
      </SocialLink>
    </li>
  );
};

export default SocialIcon;

export type NavLinkType = {
  name: string;
  url: string;
};

export type SocialLinkType = {
  icon: string;
  url: string;
  /** Accessible name: the link shows only an icon. */
  name: string;
};

export type CTAType = {
  title: string;
  url: string;
  sameTab?: boolean;
};

// env
export type ExperienceType = {
  role: string;
  company: string;
  companyUrl: string;
  started: Date | string;
  upto: Date | 'present' | string;
  tasks: string[];
  /** Optional image gallery rendered as a small carousel (e.g. build photos). */
  images?: string[];
};

export type ProjectType = {
  id: string;
  name: string;
  url: string;
  year?: number;
  img: string;
  tags: string[];
  repo?: string;
  /** Clip corto que reemplaza a la imagen (la imagen queda de póster). */
  video?: string;
};

export interface FeaturedProjectType
  extends Omit<ProjectType, 'year' | 'repo'> {
  description: string;
  repo?: string;
  tasks?: string;
}

export type StringKeyValueType = {
  [link: string]: string;
};

export type Direction = 'up' | 'right' | 'down' | 'left';

export type SoftwareSkillType = { name: string; icon: string };

export type BreakpointType = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';

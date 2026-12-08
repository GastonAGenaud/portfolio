'use client';
import { ProjectType } from '@/lib/types';
import { blurImageURL } from '@/lib/utils/config';

import { Icon } from '@iconify/react';
import { motion, MotionProps } from 'framer-motion';
import Image from 'next/image';
import { useEffect, useState } from 'react';

const ProjectCard = ({
  name,
  url,
  repo,
  year,
  img,
  tags,
  ...rest
}: ProjectType & MotionProps) => {
  // To avoid hydration failed error
  const [domLoaded, setDomLoaded] = useState(false);

  useEffect(() => {
    setDomLoaded(true);
  }, []);

  return domLoaded ? (
    <motion.div {...rest} className="w-full max-w-[350px]">
      {/* A plain block, not a <button>: it holds links, and interactive
          elements cannot be nested. Keyboard users reach the links inside. */}
      <div
        onClick={(e) => {
          // Don't run this if the clicked target is an anchor element
          if ((e.target as HTMLElement).closest('a')) return;
          window.open(url);
        }}
        className="block w-full overflow-hidden transition-all duration-200 rounded-md shadow-xl cursor-pointer group bg-bg-secondary dark:shadow-2xl"
      >
        <div className="overflow-hidden h-[200px]">
          <Image
            src={img}
            alt={name}
            width={800}
            height={450}
            placeholder="blur"
            blurDataURL={blurImageURL}
            className="object-cover w-full h-full transition-all duration-300 group-hover:scale-110 group-focus-within:scale-110"
          />
        </div>
        <div className="p-4 py-3 space-y-1">
          <div className="flex items-center justify-between">
            <p className="font-mono text-xs capitalize">{tags.join(' | ')}</p>
            <div className="flex items-center space-x-1.5">
              {repo && (
                <a
                  href={repo}
                  aria-label={`${name} — GitHub`}
                  className="block duration-200 hover:text-accent"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Icon
                    icon="tabler:brand-github"
                    width={20}
                    height={20}
                    aria-hidden="true"
                  />
                </a>
              )}
              <a
                href={url}
                aria-label={name}
                className="block duration-200 hover:text-accent"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Icon
                  icon="ci:external-link"
                  width={22}
                  height={22}
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>
          <h3 className="flex justify-between font-medium capitalize duration-200 group-hover:text-accent">
            <span>{name}</span>
            {year && <span className="mr-1">{year}</span>}
          </h3>
        </div>
      </div>
    </motion.div>
  ) : (
    <></>
  );
};

export default ProjectCard;

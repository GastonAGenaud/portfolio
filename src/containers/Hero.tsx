'use client';
import { useHeroSection } from '@/lib/content/hero';

import { Button, Wrapper } from '@/components';

import { slideUp } from '@/styles/animations';

import { motion, useReducedMotion } from 'framer-motion';

const Hero = () => {
  const { cta, subtitle, title, tagline, description, specialText } =
    useHeroSection();

  const reduceMotion = useReducedMotion();
  const enter = (index: number) => ({
    variants: slideUp({ delay: 0.06 * index, duration: 0.55, offset: 10 }),
    initial: reduceMotion ? (false as const) : 'hidden',
    animate: 'show',
  });

  return (
    <Wrapper
      id="hero"
      className="flex flex-col justify-center h-full min-h-screen gap-6 mt-12 xs:gap-7 xs:mt-0"
    >
      <motion.p
        {...enter(0)}
        className="font-mono text-sm md:text-base text-accent"
      >
        {subtitle}
      </motion.p>

      <div className="max-w-5xl text-[clamp(2.25rem,6vw,4.5rem)] font-bold tracking-[-0.04em]">
        <motion.h1
          {...enter(1)}
          className="text-slate-900 dark:text-slate-200 capitalize mb-2 leading-[1.1]"
        >
          {title}
        </motion.h1>
        <motion.p
          {...enter(2)}
          className="max-w-[23ch] text-[0.9em] font-semibold leading-[1.12] tracking-[-0.025em] [text-wrap:balance]"
        >
          {tagline}
        </motion.p>
      </div>

      <motion.p
        {...enter(3)}
        className="max-w-xl text-base leading-relaxed md:text-lg"
      >
        {description}
      </motion.p>

      <motion.p
        {...enter(4)}
        className="font-mono text-xs md:text-sm text-accent"
      >
        {specialText}
      </motion.p>

      {cta && (
        <Button
          size="lg"
          type="link"
          {...enter(5)}
          href={cta?.url ?? '#'}
          className={`mt-5 xs:mt-8 md:mt-10 ${
            cta.hideInDesktop ? 'md:hidden' : ''
          }`}
          sameTab={cta?.sameTab}
        >
          {cta.title}
        </Button>
      )}
    </Wrapper>
  );
};

export default Hero;

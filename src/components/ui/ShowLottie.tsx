'use client';
import { useReducedMotion } from 'framer-motion';
import dynamic from 'next/dynamic';
import React from 'react';

const Player = dynamic(
  () => import('@lottiefiles/react-lottie-player').then((mod) => mod.Player),
  { ssr: false }
);

type Props = {
  path: any;
  className?: string;
};

const ShowLottie = ({ path, className = '' }: Props) => {
  // Decorative loops stay on their first frame for visitors who ask for less motion.
  const reduceMotion = useReducedMotion();

  return (
    <div className={`max-w-sm md:max-w-md ${className}`} aria-hidden="true">
      <Player autoplay={!reduceMotion} loop src={path}></Player>
    </div>
  );
};

export default ShowLottie;

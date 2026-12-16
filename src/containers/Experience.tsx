'use client';
import { useExperienceSection } from '../lib/content/experience';
import { getSectionAnimation } from '../styles/animations';
import Timeline from './Timeline';
import { motion } from 'framer-motion';

const Experience = () => {
  return (
    <motion.section
      id="experience"
      className="gg-section"
      {...getSectionAnimation}
    >
      <h2 className="heading-secondary">{useExperienceSection().title}</h2>
      <Timeline />
    </motion.section>
  );
};

export default Experience;

'use client';
import { useTheme } from '@/lib/hooks/use-theme';

import { tokens } from '@/locales/tokens';

import { Icon } from '@iconify/react';
import { motion, MotionProps } from 'framer-motion';
import { useTranslation } from 'react-i18next';

interface Props extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  className?: string;
}

const DarkModeButton = ({
  className,
  onClick,
  ...rest
}: Props & MotionProps) => {
  const { isDarkMode, toggle } = useTheme();
  const { t } = useTranslation();

  const clickHandler = (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
    onClick && onClick(e);
    toggle();
  };

  return (
    <motion.button
      type="button"
      aria-label={t(tokens.common.toggleTheme)}
      aria-pressed={isDarkMode}
      className={`rounded-lg p-2 hover:text-accent focus:text-accent focus:bg-bg-secondary cursor-pointer w-fit ${className} duration-200`}
      onClick={clickHandler}
      {...rest}
    >
      <Icon
        icon={isDarkMode ? 'carbon:sun' : 'ph:moon'}
        width="26"
        height="26"
        aria-hidden="true"
      />
    </motion.button>
  );
};

export default DarkModeButton;

'use client';
type Props = {
  onClick: (event: React.MouseEvent) => void;
  className?: string;
  navbarCollapsed: boolean;
  label: string;
};

const NavButton = ({ onClick, className, navbarCollapsed, label }: Props) => {
  const classes = `bg-accent h-0.5 duration-200 ${
    navbarCollapsed ? 'absolute' : ''
  }`;

  return (
    <button
      type="button"
      aria-label={label}
      aria-expanded={navbarCollapsed}
      // The ::before widens the tap area to 44px tall without moving the icon.
      className={`${className} relative w-7 h-7 group transition before:absolute before:-inset-x-1 before:-inset-y-2 before:content-['']`}
      onClick={onClick}
    >
      <div
        className={`flex flex-col items-end relative ${
          navbarCollapsed
            ? 'space-y-0 rotate-90 duration-300 delay-100'
            : 'group-hover:space-y-1 group-focus:space-y-1 space-y-1.5'
        }`}
      >
        <div
          className={`w-7 ${classes} ${navbarCollapsed ? 'rotate-45' : ''}`}
        ></div>
        <div
          className={`${classes} w-6 ${
            navbarCollapsed ? 'opacity-0' : 'opacity-100'
          }`}
        ></div>
        <div
          className={`${classes} ${navbarCollapsed ? '-rotate-45 w-7' : 'w-5'}`}
        ></div>
      </div>
    </button>
  );
};

export default NavButton;

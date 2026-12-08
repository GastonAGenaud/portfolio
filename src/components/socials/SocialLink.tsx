type Props = {
  children: React.ReactNode;
  className?: string;
  href: string;
  'aria-label'?: string;
  title?: string;
};

const SocialLink = ({ href, children, className = '', ...rest }: Props) => {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`block text-sm p-2.5 hover:text-accent hover:-translate-y-1 focus:text-accent focus:-translate-y-1 duration-200 ${className}`}
      {...rest}
    >
      {children}
    </a>
  );
};

export default SocialLink;

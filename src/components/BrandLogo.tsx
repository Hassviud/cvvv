interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className = 'w-8 h-8' }: BrandLogoProps) {
  return <img src={`${import.meta.env.BASE_URL}brand-logo.svg`} alt="" className={className} />;
}

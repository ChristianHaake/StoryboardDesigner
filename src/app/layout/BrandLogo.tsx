import { useTranslation } from 'react-i18next';
import logoSquareDefault from '../../assets/logo-square-default.png';
import logoSquareInverted from '../../assets/logo-square-inverted.png';

interface LocalBrandLogoProps {
  showTagline?: boolean;
  className?: string;
  inverted?: boolean;
}

export default function BrandLogo({ className = '', inverted = false }: LocalBrandLogoProps) {
  const { t } = useTranslation();
  return (
    <span className={`family-brand ${className}`}>
      <img
        src={inverted ? logoSquareInverted : logoSquareDefault}
        alt=""
        className="brand-logo-default"
        width="56"
        height="56"
      />
      <img
        src={logoSquareInverted}
        alt=""
        className="brand-logo-inverted hidden"
        width="56"
        height="56"
      />
      <strong>{t('brand.name')}</strong>
    </span>
  );
}

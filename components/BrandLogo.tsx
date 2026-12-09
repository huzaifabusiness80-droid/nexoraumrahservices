import Image from "next/image";

interface BrandLogoProps {
  width?: number;
  height?: number;
  className?: string;
  priority?: boolean;
  sizes?: string;
  forceDarkLogo?: boolean;
}

export default function BrandLogo({
  width = 240,
  height = 85,
  className = "h-12 w-auto object-contain",
  priority = false,
  sizes,
  forceDarkLogo = false,
}: BrandLogoProps) {
  if (forceDarkLogo) {
    return (
      <Image
        src="/images/logos/image.png"
        alt="Nexora Journeys"
        width={width}
        height={height}
        sizes={sizes}
        priority={priority}
        className={className}
      />
    );
  }

  return (
    <>
      <Image
        src="/images/nexora-journeys-logo-cropped.png"
        alt="Nexora Journeys"
        width={width}
        height={height}
        sizes={sizes}
        priority={priority}
        className={`${className} dark:hidden`}
      />
      <Image
        src="/images/logos/image.png"
        alt="Nexora Journeys"
        width={width}
        height={height}
        sizes={sizes}
        priority={priority}
        className={`${className} hidden dark:block`}
      />
    </>
  );
}

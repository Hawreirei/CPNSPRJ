/** The horizontal logo: blue on light backgrounds, the reversed (white) version in the dark theme. */
export function Logo({ className = '' }: { className?: string }) {
  const base = import.meta.env.BASE_URL;
  return (
    <>
      <img src={`${base}logo-skorin-casn.svg`} alt="SKORIN CASN" width={372} height={56} className={`w-auto dark:hidden ${className}`} />
      <img src={`${base}logo-skorin-casn-putih.svg`} alt="SKORIN CASN" width={372} height={56} className={`hidden w-auto dark:block ${className}`} />
    </>
  );
}

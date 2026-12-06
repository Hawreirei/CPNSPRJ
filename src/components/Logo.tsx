/** The horizontal logo: blue on light backgrounds, the reversed (white) version in the dark theme. */
export function Logo({ className = '' }: { className?: string }) {
  const base = import.meta.env.BASE_URL;
  return (
    <>
      <img src={`${base}logo-skorin.svg`} alt="SKORIN" width={257} height={56} className={`w-auto dark:hidden ${className}`} />
      <img src={`${base}logo-skorin-putih.svg`} alt="SKORIN" width={257} height={56} className={`hidden w-auto dark:block ${className}`} />
    </>
  );
}

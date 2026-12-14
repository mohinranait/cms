// Loads Google Fonts in the browser instead of through next/font/google,
// so `next build` does not need to download fonts from the build server.
// families: Google Fonts css2 family specs, e.g. "Hind+Siliguri:wght@400;500;600;700"
export default function GoogleFonts({ families = [] }: { families?: string[] }) {
  if (!families.length) return null;

  const href = `https://fonts.googleapis.com/css2?${families
    .map((family) => `family=${family}`)
    .join("&")}&display=swap`;

  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link rel="stylesheet" href={href} />
    </>
  );
}

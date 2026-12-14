import Script from "next/script";

const ExternalScript = ({ src, id }: { src?: string | null; id: string }) => {
  if (!src) return null;

  return <Script id={id} src={src} strategy="afterInteractive" />;
};

export default ExternalScript;

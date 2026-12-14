import "./coming-soon.css";

/** Root layout for stores that have not chosen a theme yet. */
export default function ComingSoonLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

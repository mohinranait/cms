import { getStorefront } from "@/features/storefront/server/context";

/** Shown on a store's domain until the owner picks a theme. */
export default async function ComingSoonPage() {
  const store = await getStorefront();
  return (
    <main>
      <h1>{store.name}</h1>
      <p>Our store is opening soon.</p>
    </main>
  );
}

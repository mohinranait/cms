import { sectionText, type SectionText } from "@/themes/shared/section-text";

import type { ApiResponse } from "@glossyglow/types/api.type";
import type { Brand } from "@glossyglow/types/brand.type";
import BrandCard from "./BrandCard";
import { fetchData } from "@glossyglow/lib/fetch-data";

const BrandSliders = async ({ text }: { text?: SectionText } = {}) => {
 const { data: brands = [] } =
   (await fetchData<ApiResponse<Brand[]>>({ api: "brands?per_page=80" })) || {};

  // const { data: getData } = useGetBrandsQuery(`per_page=80`);


  if (!brands.length) return null;

  const half = Math.ceil(brands.length / 2);
  const row1 = brands.slice(0, half);
  const row2 = brands.slice(half);

  return (
   <section className="py-6">
     <div className="container overflow-hidden space-y-4 relative">
      <div className="pb-2 ">
        <p className="text-2xl font-semibold text-center">{sectionText(text, "title", "Shop By Brands")}</p>
      </div>
      {/* left fade */}
      <div className="pointer-events-none absolute left-0 top-0 h-full w-16 md:w-32 z-10 bg-gradient-to-r from-white to-transparent" />
      {/* right fade */}
      <div className="pointer-events-none absolute right-0 top-0 h-full w-16 md:w-32 z-10 bg-gradient-to-l from-white to-transparent" />

      <MarqueeRow items={row1} direction="left" />
      <MarqueeRow items={row2} direction="right" />
    </div>
   </section>
  );
};

const MarqueeRow = ({
  items,
  direction = "left",
}: {
  items: Brand[];
  direction?: "left" | "right";
}) => {
  const looped = [...items, ...items];

  return (
    <div className="overflow-hidden [mask-image:linear-gradient(to_right,transparent_0%,black_10%,black_90%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_right,transparent_0%,black_10%,black_90%,transparent_100%)]">
      <div
        className={`flex gap-3 w-max ${
          direction === "left"
            ? "animate-marquee-left"
            : "animate-marquee-right"
        }`}
      >
        {looped.map((brand, idx) => (
          <div
            key={`${brand.id}-${idx}`}
            className="shrink-0 w-[150px] md:w-[180px]"
          >
            <BrandCard brand={brand} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default BrandSliders;

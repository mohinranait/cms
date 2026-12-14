import type { Brand } from "@glossyglow/types/brand.type";
import Image from "next/image";
import Link from "next/link";
import noImage from "@public/assets/images/no-image.png";

const BrandCard = ({ brand }: { brand: Brand }) => {
  return (
    <Link
      href={`/products?brand_ids=${brand?.id}`}
      aria-label={brand?.brand_name ? `Shop ${brand.brand_name} products` : "Brand"}
      className="px-6 py-2 flex items-center justify-center border border-gray-100 rounded-xl w-full h-full"
    >
      <Image
        src={brand?.brand_image || noImage}
        width={180}
        height={80}
        alt={ brand?.brand_image_alt || brand?.brand_name || "Brand logo"}
        sizes="(max-width: 768px) 150px, 180px"
        className="rounded-xl max-h-[80px] w-auto object-contain"
      />
    </Link>
  );
};

export default BrandCard;
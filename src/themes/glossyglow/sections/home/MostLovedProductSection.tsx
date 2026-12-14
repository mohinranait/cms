import { sectionText, type SectionText } from "@/themes/shared/section-text";

import type { ApiResponse } from '@glossyglow/types/api.type';
import type { Product } from '@glossyglow/types/product.type';
import React from 'react'
// import { fetchData } from '@glossyglow/lib/fetch-data';
import MostLovedProducts from './MostLovedProducts';
import { fetchData } from '@glossyglow/lib/fetch-data';
// import { useGetMostLovedProductsQuery } from '@glossyglow/store/api/productApi';
// import { useParams } from 'next/navigation';

const MostLovedProductSection = async ({ text }: { text?: SectionText } = {}) => {
    // const { locale } = useParams();
  const data = await fetchData<ApiResponse<Product[]>>({ api: "most-loved-product?per_page=20" });
  // const loveProducts = data?.data || [];
  // const { data, isLoading } = useGetMostLovedProductsQuery({
  //   locale,
  //   searchQuery: `per_page=10`,
  // });

  const loveProducts = data?.data || [];
  // console.log({loveProducts});

  return (
    <section className='py-5'>
      <MostLovedProducts products={loveProducts} text={text} />
    </section>
  );
}

export default MostLovedProductSection
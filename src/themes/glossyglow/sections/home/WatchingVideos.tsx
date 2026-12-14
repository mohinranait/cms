import { sectionText, type SectionText } from "@/themes/shared/section-text";
import type { ApiResponse } from '@glossyglow/types/api.type';
import type { Product } from '@glossyglow/types/product.type';
import React from 'react'
import WatchingVideoSlider from './WatchingVideoSlider';
import { fetchData } from '@glossyglow/lib/fetch-data';
import { Translations } from '@glossyglow/types/translation.type';

type Props= {
  text?: SectionText;
  translations: Translations;
}

const WatchingVideos = async ({ translations, text }: Props) => {

   const data = await fetchData<ApiResponse<Product[]>>({ api: "review-links" });
   const products = data?.data || []

   if(!products || products.length === 0) {
      return null;
   }

  return (
    <section className='py-5'>
      <div className="container">
        <div className='pb-5 pt-3'>
          <h4 className='text-xl md:text-2xl lg:text-4xl font-title pb-2 font-semibold text-center'>{sectionText(text, "title", "Why Customers Keep Coming Back")}</h4>
          <p className='text-center text-sm '> {sectionText(text, "subtitle", translations["why-customers-keep-coming-back"] || "Real reviews, routines, tutorials, and favorite finds.")}</p>
        </div>
        <WatchingVideoSlider  products={products} />
      </div>
    </section>
  )
}

export default WatchingVideos
import type { HomeCategory } from '@glossyglow/types/category.type';
import React from 'react'
import BeautyCareSlider from './BeautyCareSlider';

const BeautyCareProducts = async ({ category }: { category: HomeCategory }) => {
  return (
    <section className='py-5'>
      <BeautyCareSlider  category={category} />
    </section>
  );
}

export default BeautyCareProducts
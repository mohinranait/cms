/** One slide of a slider (stored as JSON in sliders.slides). */
export type Slide = {
  id: string;
  image: string;
  mobileImage: string;
  title: string;
  text: string;
  buttonText: string;
  buttonLink: string;
};

export interface SliderSummary {
  id: string;
  name: string;
  slideCount: number;
  updatedAt: Date;
}

export interface SliderDetails {
  id: string;
  name: string;
  slides: Slide[];
}

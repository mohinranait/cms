/** One slide of a slider (stored as JSON in sliders.slides). */
export type Slide = {
  id: string;
  image: string;
  mobileImage: string;
  title: string;
  text: string;
  buttonText: string;
  buttonLink: string;
  /** Behind the image (or instead of it) */
  bgColor: string;
  /** Text and button alignment */
  align: "left" | "center" | "right";
  /** Which part of the image stays visible when it is cropped */
  imagePosition: "center" | "top" | "bottom" | "left" | "right";
  /** Hidden from visitors when false */
  active: boolean;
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

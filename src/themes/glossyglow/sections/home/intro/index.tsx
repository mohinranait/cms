
import type { ApiResponse } from "@glossyglow/types/api.type";
import type { Slider } from "@glossyglow/types/slider.type";
import { fetchData } from "@glossyglow/lib/fetch-data";
import IntroSlider from "./IntroSlider";
import FeatureCategory from "./FeatureCategory";
const Intro = async () => {
  const { data: sliders = [] } =
    (await fetchData<ApiResponse<Slider[]>>({
      api: "sliders",
      revalidate: 3600, // 1 hour
    })) || {};
  return (
    <section className="banner py-6">
      <div className="container ">
        <div>
          <div className="lg:grid space-y-4 md:space-y-0 grid-cols-3 gap-5">
            <div className="col-span-2">
              <IntroSlider sliders={sliders} />
            </div>
            <FeatureCategory  />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Intro;

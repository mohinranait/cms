"use client";
import { sectionText, type SectionText } from "@/themes/shared/section-text";
import type { Settings } from "@glossyglow/types/settings.type";
import { toast } from "react-toastify";
import { useForm } from "react-hook-form";
import { useAddToNewsletterMutation } from "@glossyglow/store/api/contactAPI";
import { useAppSelector } from "@glossyglow/store/hooks";
import { CiMail } from "react-icons/ci";

const SubscriptionForm = ({ settings, text }: { settings?: Settings | null; text?: SectionText }) => {
  const [addToNewsLetter] = useAddToNewsletterMutation();
  const { translations } = useAppSelector((state) => state.common);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<{ email: string }>();
  const onSubmit = async (data: { email: string }) => {
    const newMessage = {
      email: data.email,
    };
    // console.log(newMessage);

    addToNewsLetter(newMessage)
      .unwrap()
      .then((response) => {
        // Handle the successful response if necessary
        toast.success("Thank you for subscribe us.");
        reset();
      })
      .catch((error) => {
        // Handle the error if necessary
        toast.error("Failed to subscribe");
        console.log(error);
      });
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="bg-white mb-10  w-full mx-auto  lg:w-2/3 xl:w-1/2 border border-gray-200 lg:rounded-[150px] relative z-10 lg:-mb-20 py-4"
    >
      <p className="text-3xl font-title text-center font-semibold">
        {sectionText(text, "title", "Subscribe to our newsletter")}
      </p>
      <p className="text-base text-center text-gray-600 ">
        {sectionText(
          text,
          "subtitle",
          "Stay updated! Subscribe to our mailing list for news, updates, and exclusive offers."
        )}
      </p>
      <div>
        <div className="flex md:justify-center pt-2">
          <div
            className={`mx-auto max-w-[450px] w-[90vw] border  rounded-full overflow-hidden lg:w-[400px] h-12 flex items-center ${errors.email ? "border-red-500" : "border-gray-200"} `}
          >
            <CiMail size={30} className="ml-4" />

            <input
              className="rounded-l-full w-full h-full focus-visible:outline-none border-0"
              type="email"
              placeholder="Enter your email"
              aria-label="Email address for newsletter"
              {...register("email", {
                pattern: {
                  value: /^[^@ ]+@[^@ ]+\.[^@ .]{2,}$/,
                  message: "Email is not valid.",
                },
                required: "Email is required.",
              })}
            />
            <button
              className="inline-block px-4 py-1 text-center rounded-full mr-2.5"
              type="submit"
              aria-label="Subscribe to newsletter"
              style={{
                backgroundColor: settings?.colors?.primary,
                color: settings?.colors?.primary_text,
              }}
            >
              {sectionText(text, "buttonText", translations["submit"] || "Subscribe")}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
};

export default SubscriptionForm;

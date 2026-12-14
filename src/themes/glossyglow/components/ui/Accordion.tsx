import { useState, useRef, useEffect } from "react";
import type { ReactNode } from "react";
import { BiMinus, BiPlus } from "react-icons/bi";

interface AccordionProps {
  title: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
}

const Accordion = ({ title, children, defaultOpen = false }: AccordionProps) => {
  const [open, setOpen] = useState(defaultOpen);
  const [contentHeight, setContentHeight] = useState(0);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (contentRef.current) {
      setContentHeight(open ? contentRef.current.scrollHeight : 0);
    }
  }, [open, children]);

  return (
    <div className="w-full border rounded-md border-gray-50">
      <button
        onClick={() => setOpen(!open)}
        className="w-full px-4 font-semibold text-left py-2 capitalize tracking-wider text-lg leading-[25px]  flex justify-between items-center  transition-colors duration-200"
        aria-expanded={open}
      >
        {title}
        <span
          className={`ml-2 transform transition-transform duration-500 ${
            open ? "rotate-180" : "rotate-0"
          }`}
          aria-hidden="true"
        >
          {open ? (
            <BiMinus className="" size={20} />
          ) : (
            <BiPlus className="" size={20} />
          )}
        </span>
      </button>

      <div
        ref={contentRef}
        style={{
          maxHeight: `${contentHeight}px`,
          transition: "max-height 0.5s ease-in-out, opacity 0.2s ease-in-out",
          opacity: open ? 1 : 0,
          overflow: "hidden",
        }}
        className="bg-transparent px-4"
      >
        <div className=" pb-4 pt-2 ">{children}</div>
      </div>
    </div>
  );
};

export default Accordion;

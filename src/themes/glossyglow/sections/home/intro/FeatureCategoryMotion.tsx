"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";

const FeatureCategoryMotion = ({
  children,
  index = 0,
}: {
  children: ReactNode;
  index?: number;
}) => {
  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 30,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.5,
        delay: index * 0.3,
        ease: "easeOut",
      }}
    >
      {children}
    </motion.div>
  );
};

export default FeatureCategoryMotion;
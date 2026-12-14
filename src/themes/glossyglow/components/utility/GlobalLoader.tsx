"use client";

import { useAppSelector } from "@glossyglow/store/hooks";
import LoaderOverlay from "@glossyglow/components/elements/loaders/LoaderOverlay";

// this will apply overlay loader for full screen
const GlobalLoader = () => {
  const { isGlobalLoading } = useAppSelector((state) => state.common);
  // console.log(isGlobalLoading);
  if (isGlobalLoading) return <LoaderOverlay />;
  return null;
};

export default GlobalLoader;

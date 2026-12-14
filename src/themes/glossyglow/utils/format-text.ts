export const getSlicedText = (text: string | null | undefined, size: number) => {
  if (typeof text === "string") {
    if (text.length > size) return text.slice(0, size) + "...";
  }
  return text;
};

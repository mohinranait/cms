// Truncates an HTML string to a max character count (based on visible text,
// not tag markup) without breaking any HTML tags in the middle.
export const truncateHTML = (html: string | null | undefined, maxChars = 500) => {
  if (!html) return { truncated: "", isTruncated: false };

  let textLength = 0;
  let result = "";
  let i = 0;
  const openTagsStack = [];

  while (i < html.length && textLength < maxChars) {
    if (html[i] === "<") {
      const tagEnd = html.indexOf(">", i);
      if (tagEnd === -1) break;

      const tag = html.slice(i, tagEnd + 1);
      result += tag;

      // Track open/close tags so we can properly close them later
      const isClosingTag = /^<\//.test(tag);
      const isSelfClosing =
        /\/>$/.test(tag) || /^<(br|img|hr|input|meta|link)\b/i.test(tag);

      if (!isClosingTag && !isSelfClosing) {
        const tagNameMatch = tag.match(/^<([a-zA-Z0-9]+)/);
        if (tagNameMatch) openTagsStack.push(tagNameMatch[1]);
      } else if (isClosingTag) {
        const tagNameMatch = tag.match(/^<\/([a-zA-Z0-9]+)/);
        if (tagNameMatch) {
          const idx = openTagsStack.lastIndexOf(tagNameMatch[1]);
          if (idx !== -1) openTagsStack.splice(idx, 1);
        }
      }

      i = tagEnd + 1;
    } else {
      result += html[i];
      textLength++;
      i++;
    }
  }

  const isTruncated = textLength >= maxChars && i < html.length;

  // Close any tags left open so the HTML stays valid
  while (openTagsStack.length) {
    const tagName = openTagsStack.pop();
    result += `</${tagName}>`;
  }

  return { truncated: result, isTruncated };
};

// exclude property
export const excludeCategoryProperties = () => {
  const exclude = ["description",'header_script',"meta_description","meta_title","head_title","meta_keyword","brands","mega_menu_image_two","mega_menu_image_two_alt","mega_menu_image_one","mega_menu_image_one_alt","mega_menu_image_three","mega_menu_image_three_alt"];
  const params = new URLSearchParams();
  params.append("exclude", JSON.stringify(exclude));

  return params;
};

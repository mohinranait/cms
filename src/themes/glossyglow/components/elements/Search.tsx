import type { KeyboardEvent } from "react";
import {
  useGetPopularSearchQuery,
  useGetSearchHistoriesQuery,
  useLazyGetSearchSuggestionsQuery,
  useRemoveSearchHistoryMutation,
} from "@glossyglow/store/api/searchAPI";
import { getSlicedText } from "@glossyglow/utils/format-text";
import { usePathname, useRouter } from "@/themes/shared/navigation";
import { useSearchParams } from "next/navigation";
import React, { useEffect, useMemo, useState } from "react";
import { FiSearch } from "react-icons/fi";
import { HiMagnifyingGlass } from "react-icons/hi2";
import { useAppSelector } from "@glossyglow/store/hooks";
import { toast } from "react-toastify";
import { useDebounce } from "@glossyglow/hooks/useDebounce";
import Image from "next/image";
import { motion } from "framer-motion";

// Typewriter hook: types a word, pauses, deletes it, moves to next word, loops
const useTypewriter = (
  words: string[],
  typingSpeed = 90,
  deletingSpeed = 45,
  pauseTime = 1200,
) => {
  const [wordIndex, setWordIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [text, setText] = useState("");

  useEffect(() => {
    if (!words?.length) return;
    const currentWord = words[wordIndex % words.length] || "";
    let timeout: ReturnType<typeof setTimeout> | undefined;

    if (!isDeleting) {
      if (charIndex < currentWord.length) {
        timeout = setTimeout(() => {
          setText(currentWord.slice(0, charIndex + 1));
          setCharIndex((c) => c + 1);
        }, typingSpeed);
      } else {
        // finished typing, pause before deleting
        timeout = setTimeout(() => setIsDeleting(true), pauseTime);
      }
    } else {
      if (charIndex > 0) {
        timeout = setTimeout(() => {
          setText(currentWord.slice(0, charIndex - 1));
          setCharIndex((c) => c - 1);
        }, deletingSpeed);
      } else {
        // finished deleting, move to next word
        setIsDeleting(false);
        setWordIndex((i) => (i + 1) % words.length);
      }
    }

    return () => clearTimeout(timeout);
  }, [
    charIndex,
    isDeleting,
    wordIndex,
    words,
    typingSpeed,
    deletingSpeed,
    pauseTime,
  ]);

  return text;
};

const Search = () => {
  const { settings } = useAppSelector((state) => state.common);
  // console.log({settings});
  
  const [showSuggestionResults, setShowSuggestionResults] = useState(false);
  const { user } = useAppSelector((state) => state.auth);
  const [searchTerm, setSearchTerm] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  const placeholders = settings?.product_search_placeholders;
  const searchArrays = useMemo(() => {
    const list = Array.isArray(placeholders)
      ? placeholders
      : typeof placeholders === "string"
        ? [placeholders]
        : [];
    const cleaned = list.filter(
      (item) => typeof item === "string" && item.trim(),
    );
    return cleaned.length ? cleaned : ["Search here..."];
  }, [placeholders]);
  const typedPlaceholder = useTypewriter(searchArrays);

  const { data: popularSearch } = useGetPopularSearchQuery(null as unknown as void, {
    skip: !showSuggestionResults,
  });
  let popular = popularSearch?.data || [];

  const { data: userSearch } = useGetSearchHistoriesQuery(user?.id as number, {
    skip: !user || !showSuggestionResults,
  });
  let searchHistory = userSearch?.data || [];

  if (searchHistory?.length && searchTerm) {
    searchHistory = searchHistory.filter((keyword) =>
      keyword.search_name.toLowerCase().includes(searchTerm.toLowerCase()),
    );
  }

  if (popular?.length && searchTerm) {
    popular = popular.filter((keyword) =>
      keyword.search_name.toLowerCase().includes(searchTerm.toLowerCase()),
    );
  }

  const [removeHistory] = useRemoveSearchHistoryMutation();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    const pathArray = pathname.split("/");
    if (pathArray[pathArray.length - 1] !== "products") {
      setSearchTerm("");
    } else {
      const urlText = searchParams?.get("text") || "";
      setSearchTerm(urlText);
    }
  }, [pathname, searchParams]);

  const handleSearch = (text: string) => {
    const trimmed = text?.trim() || "";
    if (!trimmed) {
      router.push("/products");
      return;
    }
    const encoded = encodeURIComponent(trimmed);
    if (user) {
      router.push(`/products?text=${encoded}&reference_id=${user.id}`);
      return;
    }
    router.push(`/products?text=${encoded}`);
  };

  const handleInput = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSearch(searchTerm);
    }
  };

  let blurTimeout: ReturnType<typeof setTimeout> | undefined;

  const handleSuggestionsSelect = (suggestion: string) => {
    setSearchTerm(suggestion);
    handleSearch(suggestion);
  };

  const handleBlur = () => {
    setIsFocused(false);
    // eslint-disable-next-line react-hooks/immutability -- existing blur/focus timing, kept as-is
    blurTimeout = setTimeout(() => {
      setShowSuggestionResults(false);
    }, 200);
  };

  const handleFocus = () => {
    setIsFocused(true);
    clearTimeout(blurTimeout);
    setShowSuggestionResults(true);
  };

  const handleDeleteHistoryItem = async (itemId: number) => {
    try {
      await removeHistory({ historyId: itemId, userId: user!.id });
      toast.success("Search history removed!");
    } catch (error) {
      toast.error("Failed to remove search history");
      console.log(error);
    }
  };

  const debouncedSearchText = useDebounce(searchTerm, 300);
  const [trigger, { data }] = useLazyGetSearchSuggestionsQuery();
  const searchSuggestions = data?.data || [];

  useEffect(() => {
    if (debouncedSearchText) {
      trigger(debouncedSearchText);
    }
  }, [debouncedSearchText, trigger]);

  // show fake animated placeholder only when input is empty and not focused
  const showAnimatedPlaceholder = !searchTerm && !isFocused;

  return (
    <div className="nav-search relative mx-auto max-w-[45rem] !w-full">
      <div className="rounded-full group relative">
        <input
          value={searchTerm}
          onKeyDown={handleInput}
          onChange={(e) => setSearchTerm(e.target.value)}
          onFocus={handleFocus}
          // eslint-disable-next-line react-hooks/immutability -- see handleBlur
          onBlur={handleBlur}
          type="text"
          placeholder=""
          aria-label="Search products"
          className="search-input"
          // style={{
          //   border: `1px solid ${settings?.colors?.primary || '#e81f8c'} `,
          //   borderRight: `0px solid transparent`,
          // }}
        />

        {showAnimatedPlaceholder && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center pointer-events-none font-title text-slate-400 text-base select-none">
            <span>{typedPlaceholder}</span>
            <motion.span
              animate={{ opacity: [1, 0] }}
              transition={{
                duration: 0.7,
                repeat: Infinity,
                repeatType: "reverse",
              }}
              className="ml-[1px] inline-block w-[1px] h-4 bg-slate-400"
            />
          </div>
        )}

        <button
          type="submit"
          onClick={() => handleSearch(searchTerm)}
          aria-label="Search"
          className="search-btn "
          // style={{
          //   border: `1px solid ${settings?.colors?.primary || '#e81f8c'} `,
          //   borderLeft: `0px solid transparent`,
          // }}
        >
          <HiMagnifyingGlass size={20} />
        </button>
      </div>
      {showSuggestionResults &&
      (searchHistory?.length ||
        popular?.length ||
        searchSuggestions?.length) ? (
        <div className="z-20 absolute font-title text-slate-600 mt-2 py-2 w-full overflow-hidden rounded-md bg-white">
          {searchHistory?.length &&
          (!searchSuggestions?.length || !searchTerm) ? (
            <div className="mx-2 mb-4">
              <h3 className="mb-2 mx-2">Recently Searched</h3>
              {searchHistory?.slice(0, 5)?.map((keyword) => (
                <div
                  key={keyword.id}
                  className="cursor-pointer group px-2 py-2 flex gap-4 hover:bg-slate-100 rounded-lg"
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 20 20"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M18.3334 10C18.3334 14.6 14.6001 18.3334 10.0001 18.3334C5.40008 18.3334 2.59175 13.7 2.59175 13.7M2.59175 13.7H6.35842M2.59175 13.7V17.8667M1.66675 10C1.66675 5.40002 5.36675 1.66669 10.0001 1.66669C15.5584 1.66669 18.3334 6.30002 18.3334 6.30002M18.3334 6.30002V2.13335M18.3334 6.30002H14.6334"
                      stroke="#94A3B8"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M10 6V10.5L14 12"
                      stroke="#94A3B8"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>

                  <p
                    className="text-sm font-medium"
                    onClick={() => handleSuggestionsSelect(keyword.search_name)}
                  >
                    {getSlicedText(keyword.search_name, 30)}
                  </p>
                  <div className="flex-1 text-right hidden group-hover:block">
                    <span
                      onClick={() => handleDeleteHistoryItem(keyword.id as number)}
                      className="text-slate-600 hover:text-primary"
                    >
                      X
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : null}
          {popular?.length && (!searchSuggestions?.length || !searchTerm) ? (
            <div className="mx-2">
              <h3 className="mb-2 mx-2">Popular Keywords</h3>
              {popular?.slice(0, 5)?.map((keyword) => (
                <div
                  key={keyword.id}
                  className="cursor-pointer px-2 py-2 flex gap-4 hover:bg-slate-100 rounded-lg"
                  onClick={() => handleSuggestionsSelect(keyword.search_name)}
                >
                  <FiSearch />
                  <p className="text-sm font-medium">
                    {getSlicedText(keyword.search_name, 40)}
                  </p>
                </div>
              ))}
            </div>
          ) : null}
          {searchSuggestions?.length && searchTerm ? (
            <div className="mx-2">
              {searchSuggestions?.map((suggestion, index) => (
                <div
                  key={index}
                  className="cursor-pointer px-2 py-2 flex gap-4 hover:bg-slate-100 rounded-lg"
                  onClick={() => handleSuggestionsSelect(suggestion.text)}
                >
                  {suggestion.image ? (
                    <Image
                      src={suggestion.image}
                      alt={suggestion.text || "Not Found"}
                      width={20}
                      height={20}
                      className="h-5 w-5 rounded-sm object-cover"
                    />
                  ) : (
                    <FiSearch />
                  )}
                  <p className="text-sm font-medium">
                    {getSlicedText(suggestion.text, 40)}
                  </p>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};

export default Search;

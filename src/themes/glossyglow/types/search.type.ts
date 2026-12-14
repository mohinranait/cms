export interface SearchSuggestion {
  text: string;
  sku: string | null;
  image: string;
}

export interface SearchHistory {
  id: number | null;
  search_name: string;
}

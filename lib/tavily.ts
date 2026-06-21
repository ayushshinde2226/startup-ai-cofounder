const TAVILY_SEARCH_URL = "https://api.tavily.com/search";

export interface TavilySearchResult {
  title: string;
  url: string;
  content: string;
  score: number;
}

export interface TavilySearchResponse {
  query: string;
  answer?: string;
  results: TavilySearchResult[];
}

export async function tavilySearch(
  query: string,
  maxResults = 5
): Promise<TavilySearchResponse> {
  const apiKey = process.env.TAVILY_API_KEY;

  if (!apiKey) {
    throw new Error("TAVILY_API_KEY is not configured.");
  }

  const response = await fetch(TAVILY_SEARCH_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      query,
      search_depth: "basic",
      max_results: maxResults,
      include_answer: true,
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Tavily search failed (${response.status}): ${body}`);
  }

  return response.json() as Promise<TavilySearchResponse>;
}

export function formatSearchResults(data: TavilySearchResponse): string {
  const parts: string[] = [`Query: ${data.query}`];

  if (data.answer) {
    parts.push(`Summary: ${data.answer}`);
  }

  for (const result of data.results) {
    parts.push(
      `- ${result.title} (${result.url})\n  ${result.content.slice(0, 400)}`
    );
  }

  return parts.join("\n\n");
}

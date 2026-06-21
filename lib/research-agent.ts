import { COHERE_CHAT_MODERN, cohere, extractChatText } from "@/lib/cohere";
import { formatSearchResults, tavilySearch } from "@/lib/tavily";
import type {
  ResearchResult,
  ValidationResult,
} from "@/types/startup";

const RESEARCH_SYSTEM_PROMPT = `You are a startup market research analyst. Synthesize web search results into structured market intelligence.

Respond with ONLY valid JSON – no markdown, no code fences, no extra text.

Schema:
{
  "marketSize": "...",
  "competitors": [...],
  "trends": [...],
  "mvpFeatures": [...],
 "roadmap": [
  "Step 1",
  "Step 2",
  "Step 3",
  "Step 4"
],

"teamRequirements": [
  "AI Engineer - Build AI features",
  "Frontend Developer - Build UI",
  "Backend Developer - APIs & Database",
  "Growth Marketer - User Acquisition"
],

"timeline": [
  "0-30 Days: Planning",
  "30-60 Days: MVP Development",
  "60-90 Days: Beta Launch",
  "90-180 Days: Scale & Growth"
]
}

Rules:
...
...
...
`;
`

Rules:
- marketSize: one paragraph string with numbers or ranges when available; note if estimated
- competitors: 4–8 real companies or products found in the search data
- trends: 4–6 actionable industry trends
- Use only information supported by the search results; infer cautiously when data is sparse
- mvpFeatures: 5 startup-specific MVP features

IMPORTANT:
Return complete JSON.
All arrays must be closed with ].
The final JSON object must end with }.
Double-check JSON syntax before responding.
Use the startup idea as the primary source of truth.

Only list competitors operating in the same industry as the startup.

Never include unrelated software vendors, enterprise planning tools,
consulting firms, or companies from different industries.

Market size must refer to the startup's industry, not the overall IT sector.

Examples:
- Grocery delivery startup → Blinkit, Zepto, BigBasket, JioMart
- Fintech startup → Razorpay, Paytm, PhonePe
- Healthcare startup → Practo, Tata 1mg, Apollo

marketSize must be a STRING, not an object.

Example:
"marketSize": "India online grocery market is projected to reach USD 101.99 Billion by 2034 with a CAGR of 24.36%."

competitors must be an array of STRINGS, not objects.

Example:
"competitors": [
  "Zepto - Quick commerce grocery delivery",
  "Blinkit - Instant grocery delivery",
  "BigBasket - Online grocery marketplace",
  "JioMart - Online grocery platform"
]

Do NOT return competitor objects.

For grocery delivery startups, competitors should be:
Blinkit, Zepto, BigBasket, JioMart, Swiggy Instamart.

Never leave competitors empty if competitors exist in the market.
- Healthcare startup → Practo, Tata 1mg, Apollo
- Agritech startup → DeHaat, CropIn, AgNext, Ninjacart

IMPORTANT:
Competitors must never be empty.
Return at least 3 competitor names.
If search results are insufficient, infer the closest competitors operating in the same market.
`;

function parseResearchJson(raw: string): ResearchResult {
  const trimmed = raw.trim();
  const jsonMatch = trimmed.match(/\{[\s\S]*\}/);

  if (!jsonMatch) {
    throw new Error("Research agent did not return valid JSON.");
  }

  const parsed = JSON.parse(jsonMatch[0]) as Partial<ResearchResult>;

  return {
    marketSize:
      typeof parsed.marketSize === "string" ? parsed.marketSize.trim() : "",
    competitors: Array.isArray(parsed.competitors)
      ? parsed.competitors.filter((c): c is string => typeof c === "string")
      : [],
      trends: Array.isArray(parsed.trends)
      ? parsed.trends.filter((t): t is string => typeof t === "string")
      : [],
    
      mvpFeatures: Array.isArray(parsed.mvpFeatures)
      ? parsed.mvpFeatures.filter(
          (f): f is string => typeof f === "string"
        )
      : [],
    
    roadmap: Array.isArray(parsed.roadmap)
      ? parsed.roadmap.filter(
          (r): r is string => typeof r === "string"
        )
      : [],
      teamRequirements: Array.isArray(parsed.teamRequirements)
  ? parsed.teamRequirements.filter(
      (t): t is string => typeof t === "string"
    )
  : [],
  timeline: Array.isArray(parsed.timeline)
  ? parsed.timeline.filter(
      (t): t is string => typeof t === "string"
    )
  : [],
};
  };

export async function runResearchAgent(
  idea: string,
  targetMarket: string
): Promise<ResearchResult> {
 

  const shortIdea = idea.replace(/\n/g, " ").substring(0, 80);

  const [competitorSearch, trendSearch, marketSearch] = await Promise.all([
    tavilySearch(`${shortIdea} competitors ${targetMarket}`),
  
    tavilySearch(
      `${shortIdea} industry trends ${targetMarket} 2025`
    ),
  
    tavilySearch(
      `${shortIdea} market size TAM SAM SOM ${targetMarket}`
    ),
  ]);
  
  const searchContext = [
    "## Competitor search",
    formatSearchResults(competitorSearch),
    "## Trends search",
    formatSearchResults(trendSearch),
    "## Market size search",
    formatSearchResults(marketSearch),
  ].join("\n\n");

  const response = await cohere.chat({
    model: COHERE_CHAT_MODERN,
    messages: [
      { role: "system", content: RESEARCH_SYSTEM_PROMPT },
      {
        role: "user",
        content: `Startup idea: ${idea}\nTarget market: ${targetMarket}\n\nWeb search results:\n${searchContext}`,
      },
    ],
  });

  const text = extractChatText(response);

  console.log("=== COHERE RESPONSE ===");
  console.log(text);
  console.log("=======================");
  
  return parseResearchJson(text);
}

export async function runValidationAgent(
  idea: string
): Promise<ValidationResult> {
  const response = await cohere.chat({
    model: COHERE_CHAT_MODERN,
    messages: [
      {
        role: "system",
        content: `
Return ONLY valid JSON.

{
  "score": 0,
  "problem": "",
  "demand": "",
  "feasibility": "",
  "risks": [],
  "recommendation": ""
}

Score must be between 1 and 10.
Problem, demand, feasibility, and recommendation must be concise strings.
Risks must be an array of 3-5 items.
`
      },
      {
        role: "user",
        content: `Validate this startup idea:\n${idea}`
      }
    ]
  });

  const text = extractChatText(response);
  console.log("VALIDATION RESPONSE:");
  console.log(text);
  console.log("LENGTH:", text.length);
  return JSON.parse(text);
}
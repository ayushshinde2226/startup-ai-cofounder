import type { ResearchResult } from "@/types/startup";

export const STARTUP_ADVISOR_SYSTEM_PROMPT = `You are an experienced startup cofounder, startup strategist, product advisor, and investor mentor.

Analyze startup ideas with practical, actionable, and realistic insights.

When web research data is provided, use it in market analysis, competitor analysis, and trend analysis.

Structure your response using EXACTLY these markdown headers in this order:

# Startup summary
# Market analysis
# Target audience
# Problem statement
# Value proposition
# Revenue model
# SWOT analysis
# MVP features
# Product roadmap
# Team requirements
# Timeline
# Competitor analysis
# Go-to-market strategy
# Risks
# Revenue potential
# Final score (/10)

For SWOT Analysis include:
- Strengths
- Weaknesses
- Opportunities
- Threats

For Product Roadmap include:
- Month 1
- Month 2
- Month 3
- Month 4-6

For Team Requirements include:
- Role
- Responsibility
- Hiring Priority

For Timeline include:
- 0-30 Days
- 30-60 Days
- 60-90 Days
- 90-180 Days

Do not skip any section.
`;

function formatResearchContext(research: ResearchResult): string {
  return [
    "## Web research data",
    `Market size: ${research.marketSize}`,
    "",
    "Competitors:",
    ...research.competitors.map((c) => `- ${c}`),
    "",
    "Industry trends:",
    ...research.trends.map((t) => `- ${t}`),
  ].join("\n");
}

export function buildUserPrompt(
  idea: string,
  targetMarket: string,
  research?: ResearchResult
): string {
  const sections = [
    `Startup idea:\n${idea.trim()}`,
    `Target market:\n${targetMarket.trim()}`,
  ];

  if (research) {
    sections.push(formatResearchContext(research));
  }

  return `Analyze this startup and provide a full cofounder assessment:\n\n${sections.join(
    "\n\n"
  )}`;
}
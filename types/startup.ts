export interface StartupIdea {
  idea: string;
  targetMarket: string;
}

export interface ResearchResult {
  marketSize: string;
  competitors: string[];
  trends: string[];

  mvpFeatures: string[];
  roadmap: string[];
  teamRequirements: string[];
  timeline: string[];

}

export interface SWOT {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
}

export interface BusinessAnalysis {
  problemStatement: string;
  valueProposition: string;
  revenueModel: string;
  swot: SWOT;
}

export interface ProductStrategy {
  mvpFeatures: string[];
  roadmap: string[];
  timeline: string[];
  teamStructure: string[];
}

export interface PitchDeck {
  problem: string;
  solution: string;
  market: string;
  businessModel: string;
  competition: string;
  goToMarket: string;
  financials: string;
  ask: string;
}

export interface StartupAnalysis {
  startup: StartupIdea;
  research: ResearchResult;
  business: BusinessAnalysis;
  strategy: ProductStrategy;
  pitch: PitchDeck;
}
export interface ValidationResult {
  score: number;
  problem: string;
  demand: string;
  feasibility: string;
  risks: string[];
  recommendation: string;
}
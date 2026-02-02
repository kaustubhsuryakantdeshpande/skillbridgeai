
export interface Skill {
  name: string;
  category: 'Technical' | 'Soft' | 'Tool';
  proficiency: number;
}

export interface SkillGapData {
  skill: string;
  current: number;
  required: number;
  confidence: number;
  category: 'Technical' | 'Soft' | 'Tool';
}

export interface Recommendation {
  skill: string;
  action: string;
  resources: { name: string; url: string }[];
}

export type FitDecision = 'EXCELLENT_MATCH' | 'GOOD_POTENTIAL' | 'SKILL_GAP_PRESENT' | 'NOT_ALIGNED';

export interface ResumeMetric {
  label: string;
  score: number;
  feedback: string;
}

export interface RoadmapStep {
  title: string;
  description: string;
  targetSkill: string;
  duration: string;
  resources: { title: string; type: 'Course' | 'Project' | 'Book'; url: string }[];
}

export interface AnalysisResult {
  matchPercentage: number;
  confidenceScore: number;
  decision: FitDecision;
  decisionReasoning: string;
  gapData: SkillGapData[];
  recommendations: Recommendation[];
  summary: string;
  marketRoleAlignment: string;
  resumeMetrics: ResumeMetric[];
  categoryDistribution: { name: string; value: number }[];
  roadmap?: RoadmapStep[];
}

export interface ExternalJob {
  title: string;
  company: string;
  location: string;
  platform: string;
  url: string;
  salarySnippet?: string;
}

export interface MarketInsights {
  skillDemand: { name: string; demand: number; scarcity: number; trend: 'up' | 'down' | 'stable' }[];
  careerPaths: { role: string; fit: number; salaryRange: string; bridgeSkills: string[] }[];
  marketSentiment: string;
  overallMarketValue: string;
  skillValueComparison: { name: string; userLevel: number; marketAverage: number }[];
}

export type AppView = 'analyzer' | 'jobs' | 'campus' | 'insights' | 'docs' | 'case-studies' | 'api';

export interface Course {
  title: string;
  provider: string;
  duration: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  tags: string[];
  link: string;
}

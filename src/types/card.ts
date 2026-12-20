export interface SignalToWatchItem {
  tag?: string;
  text?: string;
}

export interface FrontendServingMetrics {
  cultural_heat_score?: number;
  audience_interest_pct?: number;
  consensus_delta?: string;
  lifecycle_horizon?: string;
  [key: string]: unknown;
}

export interface PerspectiveTriad {
  trade_anchor?: string[];
  expert_insider?: string[];
  public_practitioner?: string[];
  [key: string]: string[] | undefined;
}

export interface CoreAnalyticalTriad {
  thesis?: string;
  antithesis?: string;
  synthesis?: string;
  [key: string]: unknown;
}

export interface Mode1QuickRead {
  headline?: string;
  executive_takeaways?: string[];
  key_takeaways?: string[];
  consensus_delta?: string;
  cultural_heat_score?: number;
  audience_interest_pct?: number;
  [key: string]: unknown;
}

export interface Mode2DeepAnalyticalDossier {
  headline?: string;
  executive_takeaways?: string[];
  key_takeaways?: string[];
  perspective_triad?: PerspectiveTriad;
  core_analytical_triad?: CoreAnalyticalTriad;
  strategic_context?: string;
  downstream_impact?: string;
  downstream_impact_assessment?: string;
  section_1_narrative_hook?: string;
  section_2_industry_calculus?: string[] | string;
  section_3_ground_floor_sentiment?: string[] | string;
  section_4_bottom_line?: string[] | string;
  section_4_signals_to_watch?: (SignalToWatchItem | string)[];
  full_narrative_essay?: string;
  [key: string]: unknown;
}

export interface IntelligenceCard {
  story_id: string;
  card_id?: string;
  cluster_id?: string;
  rank?: number;
  lifecycle_horizon?: string;
  stage_sequence?: number;
  is_final_outcome?: boolean;
  canonical_headline?: string;
  polished_headline?: string;
  vertical?: string;
  archetype?: string;
  category?: string; // Derived or explicitly declared category
  lead_author?: string;
  lead_url?: string;
  total_cluster_items?: number;
  total_cluster_comments?: number;
  heat_score?: number;
  interest_pct?: number;
  frontend_serving_metrics?: FrontendServingMetrics;
  mode_1_quick_read?: Mode1QuickRead;
  mode_2_deep_analytical_dossier?: Mode2DeepAnalyticalDossier;
  status?: string;
  run_id?: string;
  synthesized_at?: string;
  published_at?: string | null;
  created_at?: string;
  updated_at?: string;
  keywords?: string[];
  tags?: string[];
  entities?: string[];
  [key: string]: unknown;
}

export interface RunRecord {
  id: string;
  run_name: string;
  uploaded_at: string;
  card_count: number;
  categories: string[];
  cards: IntelligenceCard[];
  source_filename?: string;
  notes?: string;
  labels?: string[];
}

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

export interface Mode1QuickRead {
  headline?: string;
  key_takeaways?: string[];
  [key: string]: unknown;
}

export interface Mode2DeepAnalyticalDossier {
  headline?: string;
  key_takeaways?: string[];
  perspective_triad?: PerspectiveTriad;
  strategic_context?: string;
  downstream_impact?: string;
  [key: string]: unknown;
}

export interface IntelligenceCard {
  story_id: string;
  rank?: number;
  lifecycle_horizon?: string;
  is_final_outcome?: boolean;
  canonical_headline?: string;
  archetype?: string;
  lead_author?: string;
  lead_url?: string;
  total_cluster_items?: number;
  total_cluster_comments?: number;
  frontend_serving_metrics?: FrontendServingMetrics;
  mode_1_quick_read?: Mode1QuickRead;
  mode_2_deep_analytical_dossier?: Mode2DeepAnalyticalDossier;
  category?: string; // Derived or explicitly declared category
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
  labels?: string[]; // Custom tags/labels (e.g. 'production', 'v2-candidate', 'baseline', 'high-temp')
}

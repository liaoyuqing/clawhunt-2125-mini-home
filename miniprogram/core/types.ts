export interface HomeBanner {
  id: string;
  title: string;
  image: string;
  target_path: string;
}

export type EntryVisibility = 'all' | 'verified';

export interface HomeEntry {
  id: string;
  title: string;
  icon: string;
  visible_to: EntryVisibility;
  path: string;
}

export interface HomeResource {
  id: string;
  title: string;
  category: string;
  org_name: string;
  cover: string;
  published_at: string;
}

export interface HomeEvent {
  id: string;
  title: string;
  cover: string;
  start_at: string;
  remaining_seats: number;
  total_seats: number;
}

export interface HomeStats {
  resource_count: number;
  member_company_count: number;
}

export interface HomePayload {
  banners: HomeBanner[];
  entries: HomeEntry[];
  resources: HomeResource[];
  events: HomeEvent[];
  stats: HomeStats;
}

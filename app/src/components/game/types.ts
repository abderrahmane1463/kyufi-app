/**
 * Local view-model for the leaderboard component family — deliberately
 * decoupled from the app's `LeaderboardEntry` domain type (types/index.ts).
 * Design-system components take the shape they need to render, not
 * whatever a particular feature's API happens to return; the feature layer
 * is responsible for mapping its data into this shape.
 */
export interface LeaderboardPersonView {
  id: string;
  name: string;
  /** e.g. a city name — shown as a small line under the name. */
  subtitle?: string;
  points: number;
  rank: number;
  previousRank?: number;
  avatarUrl?: string;
  /** Pre-resolved, display-ready badge labels (e.g. "Légende") — the component does not know about badge IDs. */
  badges?: string[];
  /** Marks "this is the viewing user" for a subtle highlight treatment. */
  isCurrentUser?: boolean;
}

export type LinkStatus = "active" | "expired" | "deleted";

export interface LinkRow {
  id: string;
  slug: string;
  destinationUrl: string;
  title: string | null;
  expiresAt: string | null;
  deletedAt: string | null;
  userId: string;
  createdAt: string;
  updatedAt: string;
  status: LinkStatus;
  tags: string[];
  clickCount: number;
  lastClickedAt: string | null;
}

export interface LinksApiResponse {
  data: LinkRow[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface LinksResponse {
  data: LinkRow[];
  meta: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}

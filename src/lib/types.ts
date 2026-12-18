export type Role = 'LOCATION_STAFF' | 'HQ_CARDS' | 'GTW_OPS';
export type BatchStatus = 'ORDERED' | 'IN_TRANSIT' | 'IN_COUNTRY' | 'RECEIVED';
export type LocationType = 'BRANCH' | 'FOREX_BUREAU' | 'HQ';
export type AlertType = 'LOW_STOCK' | 'MISSING_EOD' | 'DISCREPANCY' | 'HQ_SKIPPED';
export type AlertStatus = 'OPEN' | 'ACKNOWLEDGED' | 'ORDERED';

export interface PublicPortalUser {
  id: number;
  email: string;
  name: string;
  phone: string | null;
  role: Role;
  locationId: number | null;
  active: boolean;
  invitePending: boolean;
  lastLoginAt: string | null;
}

export interface Session {
  token: string;
  deviceToken: string;
  user: PublicPortalUser;
}

export type LoginResult = { otpRequired: true; challenge: string } | { otpRequired: false; session: Session };

export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

export interface LocationRef {
  id: number;
  code: string;
  name: string;
}

export interface LocationView extends LocationRef {
  type: LocationType;
  city: string | null;
  partner: string;
  active: boolean;
  threshold: { minStock: number; reorderQuantity: number } | null;
}

export interface BatchView {
  id: number;
  batchNumber: string;
  orderId: number;
  productCode: string;
  quantity: number;
  status: BatchStatus;
  inCountrySkipped: boolean;
  earlyReceiptApproved: boolean;
  receivedQuantity: number | null;
  receivedAt: string | null;
  discrepancyNote: string | null;
  discrepancyResolution: string | null;
  discrepancyResolvedAt: string | null;
  location: LocationRef | null;
  shipmentNumber: string | null;
}

export interface ShipmentView {
  id: number;
  shipmentNumber: string;
  carrier: string | null;
  trackingRef: string | null;
  dispatchedAt: string;
  inCountryAt: string | null;
  status: 'IN_TRANSIT' | 'IN_COUNTRY';
  batchCount: number;
  cardCount: number;
}

export interface ShipmentDetailView extends ShipmentView {
  destinations: { location: LocationRef; batches: BatchView[] }[];
}

export interface OrderView {
  id: number;
  reference: string;
  productCode: string;
  quantity: number;
  trigger: 'MANUAL' | 'THRESHOLD';
  notes: string | null;
  createdAt: string;
  status: BatchStatus;
  batches: BatchView[];
}

export interface OrderDraft {
  alertIds: number[];
  alertsByLocation: Record<number, number[]>;
  allocations: { locationId: number; locationName: string; quantity: number }[];
}

export interface EodView {
  reportDate: string;
  closingCount: number;
  issuedToday: number | null;
  damaged: number | null;
  submittedAt: string;
}

export interface AlertView {
  id: number;
  type: AlertType;
  status: AlertStatus;
  alertDate: string;
  location: LocationRef | null;
  batchId: number | null;
  orderId: number | null;
  payload: Record<string, unknown>;
  createdAt: string;
}

export interface MeSummary {
  location: LocationRef & { type: LocationType };
  position: number;
  pipeline: number;
  today: EodView | null;
  incoming: BatchView[];
}

export interface LocationOverviewRow {
  id: number;
  code: string;
  name: string;
  type: LocationType;
  city: string | null;
  position: number;
  pipeline: number;
  issuedLast7Days: number | null;
  daysReported: number;
  latestReportDate: string | null;
  reportedToday: boolean;
  minStock: number | null;
  reorderQuantity: number | null;
  low: boolean;
  suggestedQuantity: number;
}

export interface OpsOverview {
  byStatus: Record<BatchStatus, { batches: number; cards: number }>;
  lowLocations: LocationOverviewRow[];
  missingEodToday: LocationRef[];
  openDiscrepancies: number;
  hqSkippedOpen: number;
  openAlerts: number;
}

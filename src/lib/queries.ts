import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { accountKey } from './session';
import { api, call } from './api';
import type * as T from './types';

/** A mutation that refreshes the given query keys when it succeeds. */
export function useAction<V, R>(fn: (v: V) => Promise<R>, keys: string[][]) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => Promise.all(keys.map(queryKey => qc.invalidateQueries({ queryKey }))),
  });
}

export { keepPreviousData, useQuery };

// ---- auth
export const login = (body: { email: string; password: string; deviceToken?: string }) =>
  call<T.LoginResult>(api.post('/auth/login', body));
export const verifyOtp = (body: { challenge: string; code: string }) => call<T.Session>(api.post('/auth/verify-otp', body));
export const setPassword = (body: { token: string; password: string }) => call<null>(api.post('/auth/set-password', body));
export const forgotPassword = (body: { email: string }) => call<null>(api.post('/auth/forgot-password', body));

// ---- location staff
const enc = encodeURIComponent;

export const useMeSummary = () =>
  useQuery({ queryKey: ['me-summary', accountKey()], queryFn: () => call<T.MeSummary>(api.get('/me/summary')) });

export const useEodHistory = (page: number) =>
  useQuery({
    queryKey: ['eod', page, accountKey()],
    queryFn: () => call<T.Paged<T.EodView>>(api.get('/eod-reports', { params: { page } })),
    placeholderData: keepPreviousData,
  });

export const useMyBatches = (page: number) =>
  useQuery({
    queryKey: ['my-batches', page, accountKey()],
    queryFn: () => call<T.Paged<T.BatchView>>(api.get('/my/batches', { params: { page } })),
    placeholderData: keepPreviousData,
  });

export const useMyBatch = (batchNumber?: string) =>
  useQuery({
    queryKey: ['my-batch', batchNumber, accountKey()],
    queryFn: () => call<T.BatchView>(api.get(`/my/batches/${enc(batchNumber!)}`)),
    enabled: !!batchNumber,
    retry: false,
  });

export const useSubmitEod = () =>
  useAction(
    (b: { closingCount: number; issuedToday?: number; damaged?: number }) => call<T.EodView>(api.put('/eod-reports/today', b)),
    [['me-summary'], ['eod']]
  );

export const useReceiveBatch = () =>
  useAction(
    (v: { batchNumber: string; receivedQuantity: number; discrepancyNote?: string }) =>
      call<T.BatchView>(
        api.post(`/my/batches/${enc(v.batchNumber)}/receive`, {
          receivedQuantity: v.receivedQuantity,
          discrepancyNote: v.discrepancyNote,
        })
      ),
    [['me-summary'], ['my-batches'], ['my-batch']]
  );

// ---- HQ (ops can read)
export const useShipments = (status?: 'IN_TRANSIT' | 'IN_COUNTRY') =>
  useQuery({
    queryKey: ['shipments', status ?? 'all', accountKey()],
    queryFn: () => call<T.ShipmentView[]>(api.get('/shipments', { params: status ? { status } : {} })),
  });

export const useShipment = (shipmentNumber?: string) =>
  useQuery({
    queryKey: ['shipment', shipmentNumber, accountKey()],
    queryFn: () => call<T.ShipmentDetailView>(api.get(`/shipments/${enc(shipmentNumber!)}`)),
    enabled: !!shipmentNumber,
    retry: false,
  });

export const useMarkInCountry = () =>
  useAction(
    (shipmentNumber: string) => call<T.ShipmentDetailView>(api.post(`/shipments/${enc(shipmentNumber)}/in-country`)),
    [['shipments'], ['shipment'], ['ops-overview']]
  );

export const useLocationsOverview = () =>
  useQuery({ queryKey: ['locations-overview', accountKey()], queryFn: () => call<T.LocationOverviewRow[]>(api.get('/locations/overview')) });

// ---- ops: overview, locations, users
export const useOpsOverview = () =>
  useQuery({ queryKey: ['ops-overview', accountKey()], queryFn: () => call<T.OpsOverview>(api.get('/overview')) });

export const useLocations = () => useQuery({ queryKey: ['locations', accountKey()], queryFn: () => call<T.LocationView[]>(api.get('/locations')) });

const locationKeys = [['locations'], ['locations-overview'], ['ops-overview']];

export const useCreateLocation = () =>
  useAction(
    (b: { code: string; name: string; type: T.LocationType; city?: string }) => call<T.LocationView>(api.post('/locations', b)),
    locationKeys
  );

export const useUpdateLocation = () =>
  useAction(
    ({ id, ...b }: { id: number; name?: string; type?: T.LocationType; city?: string; active?: boolean }) =>
      call<T.LocationView>(api.patch(`/locations/${id}`, b)),
    locationKeys
  );

export const useSetThreshold = () =>
  useAction(
    ({ id, ...b }: { id: number; minStock: number; reorderQuantity: number }) =>
      call<T.LocationView>(api.put(`/locations/${id}/threshold`, b)),
    locationKeys
  );

export const useUsers = () => useQuery({ queryKey: ['users', accountKey()], queryFn: () => call<T.PublicPortalUser[]>(api.get('/users')) });

export const useInviteUser = () =>
  useAction(
    (b: { email: string; name: string; phone?: string; role: T.Role; locationId?: number }) =>
      call<T.PublicPortalUser>(api.post('/users', b)),
    [['users']]
  );

export const useUpdateUser = () =>
  useAction(
    ({ id, ...b }: { id: number; name?: string; phone?: string; role?: T.Role; locationId?: number | null; active?: boolean }) =>
      call<T.PublicPortalUser>(api.patch(`/users/${id}`, b)),
    [['users']]
  );

export const useResendInvite = () => useAction((id: number) => call<null>(api.post(`/users/${id}/resend-invite`)), [['users']]);

// ---- ops: orders, shipments, batches
export const useOrders = (page: number) =>
  useQuery({
    queryKey: ['orders', page, accountKey()],
    queryFn: () => call<T.Paged<T.OrderView>>(api.get('/orders', { params: { page } })),
    placeholderData: keepPreviousData,
  });

export const draftFromAlerts = (alertIds: number[]) => call<T.OrderDraft>(api.post('/orders/from-alerts', { alertIds }));

export const useCreateOrder = () =>
  useAction(
    (b: { allocations: { locationId: number; quantity: number }[]; notes?: string; alertIds?: number[] }) =>
      call<T.OrderView>(api.post('/orders', b)),
    [['orders'], ['batches'], ['alerts'], ['ops-overview'], ['locations-overview']]
  );

export interface BatchFilter {
  status?: T.BatchStatus;
  discrepancy?: boolean;
  locationId?: number;
  page?: number;
  limit?: number;
}

export const useBatches = (f: BatchFilter) =>
  useQuery({
    queryKey: ['batches', f, accountKey()],
    queryFn: () =>
      call<T.Paged<T.BatchView>>(
        api.get('/batches', {
          params: {
            status: f.status,
            locationId: f.locationId,
            page: f.page,
            limit: f.limit,
            discrepancy: f.discrepancy ? 'true' : undefined,
          },
        })
      ),
    placeholderData: keepPreviousData,
  });

const shipmentKeys = [['shipments'], ['batches'], ['orders'], ['ops-overview'], ['locations-overview']];

export const useDispatch = () =>
  useAction(
    (b: { shipmentNumber: string; carrier?: string; trackingRef?: string; dispatchedAt: string; batchNumbers: string[] }) =>
      call<T.ShipmentDetailView>(api.post('/shipments', b)),
    shipmentKeys
  );

export const useImportShipments = () =>
  useAction(
    (b: { csv: string; dispatchedAt: string }) => call<{ shipments: string[] }>(api.post('/shipments/import', b)),
    shipmentKeys
  );

export const useUpdateBatch = () =>
  useAction(
    ({ id, ...b }: { id: number; quantity?: number; locationId?: number }) => call<T.BatchView>(api.patch(`/batches/${id}`, b)),
    [['batches'], ['orders'], ...locationKeys]
  );

export const useApproveEarlyReceipt = () =>
  useAction(
    ({ id, reason }: { id: number; reason: string }) =>
      call<T.BatchView>(api.post(`/batches/${id}/approve-early-receipt`, { reason })),
    [['batches'], ['orders'], ['shipment']]
  );

export const useResolveDiscrepancy = () =>
  useAction(
    ({ id, resolution }: { id: number; resolution: string }) =>
      call<T.BatchView>(api.post(`/batches/${id}/resolve-discrepancy`, { resolution })),
    [['batches'], ['alerts'], ['ops-overview']]
  );

export const useImportCards = () =>
  useAction(
    ({ id, ...b }: { id: number; csv: string; currency: string; brand?: string }) =>
      call<{ added: number; duplicates: string[] }>(api.post(`/batches/${id}/cards`, b)),
    []
  );

export const useAlerts = (f: { status?: T.AlertStatus; type?: T.AlertType; page?: number }) =>
  useQuery({
    queryKey: ['alerts', f, accountKey()],
    queryFn: () => call<T.Paged<T.AlertView>>(api.get('/alerts', { params: f })),
    placeholderData: keepPreviousData,
  });

export const useAcknowledgeAlert = () =>
  useAction((id: number) => call<T.AlertView>(api.post(`/alerts/${id}/acknowledge`)), [['alerts'], ['ops-overview']]);

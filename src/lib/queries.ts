import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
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
  useQuery({ queryKey: ['me-summary'], queryFn: () => call<T.MeSummary>(api.get('/me/summary')) });

export const useEodHistory = (page: number) =>
  useQuery({
    queryKey: ['eod', page],
    queryFn: () => call<T.Paged<T.EodView>>(api.get('/eod-reports', { params: { page } })),
    placeholderData: keepPreviousData,
  });

export const useMyBatches = (page: number) =>
  useQuery({
    queryKey: ['my-batches', page],
    queryFn: () => call<T.Paged<T.BatchView>>(api.get('/my/batches', { params: { page } })),
    placeholderData: keepPreviousData,
  });

export const useMyBatch = (batchNumber?: string) =>
  useQuery({
    queryKey: ['my-batch', batchNumber],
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
    queryKey: ['shipments', status ?? 'all'],
    queryFn: () => call<T.ShipmentView[]>(api.get('/shipments', { params: status ? { status } : {} })),
  });

export const useShipment = (shipmentNumber?: string) =>
  useQuery({
    queryKey: ['shipment', shipmentNumber],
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
  useQuery({ queryKey: ['locations-overview'], queryFn: () => call<T.LocationOverviewRow[]>(api.get('/locations/overview')) });

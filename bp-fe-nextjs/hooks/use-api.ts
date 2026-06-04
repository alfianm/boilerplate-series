'use client';

import {
  useMutation,
  useQuery,
  type UseMutationOptions,
  type UseQueryOptions,
} from '@tanstack/react-query';

import { extractErrorMessage } from '@/lib/api-client';

export function useApiQuery<TData, TError = unknown>(
  options: UseQueryOptions<TData, TError>,
) {
  return useQuery<TData, TError>(options);
}

export function useApiMutation<TData, TVariables, TError = unknown>(
  options: UseMutationOptions<TData, TError, TVariables>,
) {
  return useMutation<TData, TError, TVariables>(options);
}

export { extractErrorMessage };

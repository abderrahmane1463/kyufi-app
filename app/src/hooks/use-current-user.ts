import { useQuery, useQueryClient } from "@tanstack/react-query";
import { repository } from "@/lib/repository";
import { queryKeys } from "@/lib/query-client";
import { useUserStore } from "@/store/useUserStore";

export function useCurrentUser() {
  const isAuthenticated = useUserStore((s) => s.isAuthenticated);

  return useQuery({
    queryKey: queryKeys.user,
    queryFn: () => repository.getCurrentUser(),
    enabled: isAuthenticated,
    staleTime: 15_000,
  });
}

export function useInvalidateUser() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: queryKeys.user });
}

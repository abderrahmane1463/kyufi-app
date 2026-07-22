import { useQuery } from "@tanstack/react-query";
import { repository } from "@/lib/repository";
import { queryKeys } from "@/lib/query-client";

export function useStorePoints() {
  return useQuery({
    queryKey: queryKeys.storePoints,
    queryFn: () => repository.getStorePoints(),
    staleTime: 5 * 60_000,
  });
}

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api-client";

export const useAuditLogs = (page: number = 1, entity: string = "") => {
  return useQuery({
    queryKey: ["audit-logs", page, entity],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.append("page", page.toString());
      if (entity) params.append("entity", entity);

      const response = await api.get(`/audit-logs?${params.toString()}`);
      return response.data; // { success, totalCount, totalPages, currentPage, data: logs }
    },
    placeholderData: (previousData) => previousData,
  });
};

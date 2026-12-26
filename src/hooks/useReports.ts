import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api-client";

export const useMonthlyReport = (month: string) => {
  return useQuery({
    queryKey: ["monthly-report", month],
    queryFn: async () => {
      const response = await api.get(`/reports/monthly?month=${month}`);
      return response.data; // { summary, clientIncome, clientExtras, salaries, officeIn, officeOut }
    },
    enabled: Boolean(month),
  });
};

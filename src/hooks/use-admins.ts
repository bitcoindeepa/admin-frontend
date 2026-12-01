import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { createAdmin, getAdmins } from "@/lib/api/admins"

const KEY = ["admin", "admins"] as const

export function useAdmins() {
  return useQuery({ queryKey: KEY, queryFn: getAdmins })
}

export function useCreateAdmin() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createAdmin,
    onSettled: () => queryClient.invalidateQueries({ queryKey: KEY }),
  })
}

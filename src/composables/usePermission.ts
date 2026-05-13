import { computed } from 'vue'
import { useUserStore } from '@/stores/user'
import type { Role } from '@/types/user'

const roleRank: Record<Role, number> = {
  viewer: 1,
  manager: 2,
  admin: 3
}

export function usePermission() {
  const userStore = useUserStore()
  const role = computed(() => userStore.user?.role)

  const hasRole = (roles?: Role[]) => {
    if (!roles?.length) return true
    return role.value ? roles.includes(role.value) : false
  }

  const atLeast = (target: Role) => {
    if (!role.value) return false
    return roleRank[role.value] >= roleRank[target]
  }

  return { role, hasRole, atLeast }
}

<template>
  <el-container class="layout">
    <el-aside class="layout__aside" width="236px">
      <div class="layout__brand">Smart Project Dashboard</div>
      <el-menu router :default-active="route.path" class="layout__menu">
        <el-menu-item v-for="item in menus" :key="item.path" :index="item.path">
          <el-icon>
            <component :is="iconMap[item.meta?.icon as keyof typeof iconMap]" />
          </el-icon>
          <span>{{ item.meta?.title }}</span>
        </el-menu-item>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header class="layout__header">
        <div>
          <strong>{{ route.meta.title }}</strong>
        </div>
        <div class="layout__user">
          <el-tag>{{ userStore.user?.role }}</el-tag>
          <span>{{ userStore.user?.nickname }}</span>
          <el-button :icon="SwitchButton" @click="handleLogout">退出</el-button>
        </div>
      </el-header>
      <el-main class="layout__main">
        <router-view v-slot="{ Component, route: viewRoute }">
          <keep-alive :include="keepAliveNames">
            <component :is="Component" :key="viewRoute.name" />
          </keep-alive>
        </router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { DataBoard, FolderOpened, Lock, Monitor, SwitchButton, Tickets } from '@element-plus/icons-vue'
import { getAccessibleMenu, resetDynamicRoutes } from '@/router/permission'
import { useUserStore } from '@/stores/user'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const iconMap = {
  DataBoard,
  FolderOpened,
  Lock,
  Monitor,
  Tickets
}

const menus = computed(() => getAccessibleMenu(userStore.user?.role))
const keepAliveNames = computed(() =>
  menus.value.filter((item) => item.meta?.keepAlive).map((item) => String(item.name))
)

function handleLogout() {
  userStore.logout()
  resetDynamicRoutes()
  void router.replace('/login')
}
</script>

<style scoped>
.layout {
  min-height: 100vh;
  background: var(--page-bg);
}

.layout__aside {
  border-right: 1px solid var(--border-color);
  background: #17212f;
}

.layout__brand {
  display: flex;
  height: 58px;
  align-items: center;
  padding: 0 18px;
  color: #ffffff;
  font-weight: 700;
}

.layout__menu {
  border-right: 0;
  background: transparent;
}

.layout__menu :deep(.el-menu-item) {
  color: #c9d4e5;
}

.layout__menu :deep(.el-menu-item.is-active),
.layout__menu :deep(.el-menu-item:hover) {
  background: #243449;
  color: #ffffff;
}

.layout__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid var(--border-color);
  background: var(--panel-bg);
}

.layout__user {
  display: flex;
  align-items: center;
  gap: 12px;
}

.layout__main {
  min-width: 0;
  padding: 18px;
}
</style>

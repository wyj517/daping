<template>
  <el-form :inline="true" class="app-search-bar" @submit.prevent>
    <slot />
    <el-form-item>
      <el-button type="primary" :icon="Search" @click="$emit('search')">搜索</el-button>
      <el-button :icon="Refresh" @click="$emit('reset')">重置</el-button>
    </el-form-item>
  </el-form>
</template>

<script setup lang="ts">
import { Refresh, Search } from '@element-plus/icons-vue'

defineEmits<{
  search: []
  reset: []
}>()
</script>

<style scoped>
.app-search-bar {
  padding: 16px 16px 0;
  background: var(--panel-bg);
  border: 1px solid var(--border-color);
  border-radius: 8px;
}
</style>

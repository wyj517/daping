<template>
  <div class="app-table">
    <slot name="toolbar" />
    <el-table
      v-loading="loading"
      :data="data"
      row-key="id"
      border
      height="100%"
      empty-text="暂无数据"
      @selection-change="(rows: T[]) => $emit('selectionChange', rows)"
    >
      <slot />
    </el-table>
  </div>
</template>

<script setup lang="ts" generic="T extends { id: number }">
defineProps<{
  data: T[]
  loading?: boolean
}>()

defineEmits<{
  selectionChange: [rows: T[]]
}>()
</script>

<style scoped>
.app-table {
  display: flex;
  min-height: 420px;
  flex: 1;
  flex-direction: column;
  gap: 12px;
}
</style>

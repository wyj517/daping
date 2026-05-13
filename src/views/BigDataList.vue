<template>
  <div class="page">
    <app-search-bar @search="applySearch" @reset="resetSearch">
      <el-form-item label="任务搜索">
        <el-input v-model="keywordInput" clearable placeholder="任务标题 / 负责人" @input="debouncedApplySearch" />
      </el-form-item>
      <el-form-item label="排序">
        <el-select v-model="sortBy" style="width: 150px">
          <el-option label="按 ID 升序" value="id-asc" />
          <el-option label="按进度降序" value="progress-desc" />
          <el-option label="按更新时间" value="updated-desc" />
        </el-select>
      </el-form-item>
    </app-search-bar>

    <section class="panel">
      <div class="panel__header">
        <strong>10000 条任务虚拟列表</strong>
        <span class="muted">渲染 {{ filteredTasks.length }} 条，DOM 只保留可视区</span>
      </div>
      <div class="panel__body">
        <virtual-list
          :items="filteredTasks"
          :item-height="72"
          :buffer="10"
          :get-key="(item) => item.id"
          @near-bottom="showLoadEffect"
        >
          <template #default="{ item }">
            <div v-memo="[item.id, item.progress, item.status]" class="task-row">
              <div>
                <strong>{{ item.title }}</strong>
                <div class="muted">{{ item.owner }} · {{ item.updatedAt }}</div>
              </div>
              <el-tag :type="statusType(item.status)">{{ statusText[item.status] }}</el-tag>
              <el-progress :percentage="item.progress" />
            </div>
          </template>
        </virtual-list>
        <div class="load-tip" :class="{ 'load-tip--active': loadingMore }">滚动加载效果</div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, shallowRef, ref } from 'vue'
import AppSearchBar from '@/components/AppSearchBar.vue'
import VirtualList from '@/components/VirtualList.vue'
import { fetchTasks } from '@/api/project'
import { useDebounce } from '@/composables/useDebounce'
import type { Task } from '@/types/project'
import { statusText, statusType } from '@/utils/format'

type SortBy = 'id-asc' | 'progress-desc' | 'updated-desc'

const tasks = shallowRef<Task[]>([])
const keywordInput = ref('')
const keyword = ref('')
const sortBy = ref<SortBy>('id-asc')
const loadingMore = ref(false)

const filteredTasks = computed(() => {
  const lower = keyword.value.trim().toLowerCase()
  const list = lower
    ? tasks.value.filter((item) => item.title.toLowerCase().includes(lower) || item.owner.toLowerCase().includes(lower))
    : tasks.value

  const sorted = [...list]
  if (sortBy.value === 'progress-desc') return sorted.sort((a, b) => b.progress - a.progress)
  if (sortBy.value === 'updated-desc') return sorted.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  return sorted.sort((a, b) => a.id - b.id)
})

const debouncedApplySearch = useDebounce(applySearch, 300)

function applySearch() {
  keyword.value = keywordInput.value
}

function resetSearch() {
  keywordInput.value = ''
  keyword.value = ''
  sortBy.value = 'id-asc'
}

function showLoadEffect() {
  loadingMore.value = true
  window.setTimeout(() => {
    loadingMore.value = false
  }, 480)
}

onMounted(async () => {
  const result = await fetchTasks()
  tasks.value = result.data
})
</script>

<style scoped>
.task-row {
  display: grid;
  height: 72px;
  grid-template-columns: minmax(0, 1fr) 110px 240px;
  align-items: center;
  gap: 16px;
  padding: 0 16px;
}

.task-row strong {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.load-tip {
  height: 36px;
  padding-top: 10px;
  color: var(--text-secondary);
  text-align: center;
  opacity: 0;
  transition: opacity 160ms ease;
}

.load-tip--active {
  opacity: 1;
}
</style>

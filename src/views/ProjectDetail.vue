<template>
  <div class="page">
    <div class="toolbar">
      <el-button :icon="ArrowLeft" @click="router.back()">返回</el-button>
      <el-button :icon="Refresh" :loading="loading" @click="loadDetail">刷新</el-button>
    </div>

    <el-skeleton v-if="loading && !detail" :rows="8" animated />
    <template v-else-if="detail">
      <section class="panel">
        <div class="panel__header">
          <strong>{{ detail.project.name }}</strong>
          <el-tag :type="statusType(detail.project.status)">{{ statusText[detail.project.status] }}</el-tag>
        </div>
        <div class="panel__body detail-grid">
          <div><span class="muted">负责人</span><strong>{{ detail.project.manager }}</strong></div>
          <div><span class="muted">优先级</span><strong>{{ priorityText[detail.project.priority] }}</strong></div>
          <div><span class="muted">开始时间</span><strong>{{ detail.project.startDate }}</strong></div>
          <div><span class="muted">结束时间</span><strong>{{ detail.project.endDate }}</strong></div>
          <div class="detail-grid__wide">
            <span class="muted">进度</span>
            <el-progress :percentage="detail.project.progress" />
          </div>
          <div class="detail-grid__wide">
            <span class="muted">描述</span>
            <p>{{ detail.project.description }}</p>
          </div>
        </div>
      </section>

      <section class="two-column">
        <div class="panel">
          <div class="panel__header"><strong>任务列表</strong></div>
          <div class="panel__body">
            <el-table :data="detail.tasks" border>
              <el-table-column prop="title" label="任务" min-width="180" />
              <el-table-column prop="owner" label="负责人" width="110" />
              <el-table-column label="状态" width="110">
                <template #default="{ row }">
                  <el-tag :type="statusType(row.status)">{{ statusText[row.status as ProjectStatus] }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="progress" label="进度" width="180">
                <template #default="{ row }">
                  <el-progress :percentage="row.progress" />
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>

        <div class="panel">
          <div class="panel__header"><strong>成员列表</strong></div>
          <div class="panel__body">
            <div v-for="member in detail.members" :key="member.id" class="list-line">
              <div>
                <strong>{{ member.name }}</strong>
                <div class="muted">{{ member.email }}</div>
              </div>
              <el-tag effect="plain">{{ member.role }}</el-tag>
            </div>
          </div>
        </div>
      </section>

      <section class="panel">
        <div class="panel__header"><strong>操作日志</strong></div>
        <div class="panel__body">
          <el-timeline>
            <el-timeline-item v-for="log in detail.logs" :key="log.id" :timestamp="log.time">
              {{ log.operator }} {{ log.action }}
            </el-timeline-item>
          </el-timeline>
        </div>
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, Refresh } from '@element-plus/icons-vue'
import type { ProjectDetailResult } from '@/api/project'
import type { ProjectStatus } from '@/types/project'
import { useProjectStore } from '@/stores/project'
import { priorityText, statusText, statusType } from '@/utils/format'

const route = useRoute()
const router = useRouter()
const projectStore = useProjectStore()
const loading = ref(false)
const detail = ref<ProjectDetailResult>()

async function loadDetail() {
  const id = Number(route.params.id)
  if (!id) return
  loading.value = true
  try {
    detail.value = await projectStore.loadDetail(id)
  } finally {
    loading.value = false
  }
}

// watch 路由参数变化：同一详情组件复用时重新加载数据。
watch(() => route.params.id, loadDetail)

onMounted(loadDetail)
</script>

<style scoped>
.detail-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
}

.detail-grid > div {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.detail-grid__wide {
  grid-column: span 4;
}
</style>

<template>
  <div class="page">
    <section class="metric-grid">
      <div v-for="item in metrics" :key="item.label" class="metric-card">
        <div class="metric-card__label">{{ item.label }}</div>
        <div class="metric-card__value">{{ item.value }}</div>
      </div>
    </section>

    <section class="two-column">
      <div class="panel">
        <div class="panel__header">
          <strong>项目进度概览</strong>
          <el-button :icon="Refresh" :loading="dashboard.loading" @click="load">刷新</el-button>
        </div>
        <div class="panel__body">
          <div class="chart-bars">
            <div v-for="item in chartProjects" :key="item.id" class="chart-bar">
              <div class="chart-bar__track" :style="{ height: `${item.progress}%` }" />
              <span class="chart-bar__label">{{ item.name }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="panel">
        <div class="panel__header">
          <strong>最近操作</strong>
        </div>
        <div class="panel__body">
          <div v-for="log in dashboard.logs" :key="log.id" class="list-line">
            <div>
              <strong>{{ log.action }}</strong>
              <div class="muted">{{ log.operator }}</div>
            </div>
            <span class="muted">{{ log.time }}</span>
          </div>
        </div>
      </div>
    </section>

    <section class="panel">
      <div class="panel__header">
        <strong>知识点演示</strong>
      </div>
      <div class="panel__body demo-grid">
        <div>computed 统计：{{ dashboard.runningTotal }} 个进行中项目</div>
        <div>闭包计数器：{{ counterValue }}</div>
        <div>event loop：{{ loopLogs.join(' -> ') }}</div>
        <img
          class="lazy-image"
          loading="lazy"
          alt="dashboard lazy loading"
          src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='240'%3E%3Crect width='800' height='240' fill='%23f0f7ff'/%3E%3Cpath d='M0 160 C140 80 250 190 390 110 S660 150 800 70 L800 240 L0 240 Z' fill='%232563eb' opacity='.32'/%3E%3Ctext x='34' y='62' fill='%231d2733' font-size='28' font-family='Arial'%3ELazy Image Example%3C/text%3E%3C/svg%3E"
        />
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { Refresh } from '@element-plus/icons-vue'
import { useDashboardStore } from '@/stores/dashboard'
import { createCounter, eventLoopDemo } from '@/utils/eventLoopDemo'

const dashboard = useDashboardStore()
const counter = createCounter(0)
const counterValue = ref(0)
const loopLogs = ref<string[]>([])

// computed：基于 Pinia 数据派生统计卡片，避免手动维护重复状态。
const metrics = computed(() => [
  { label: '项目总数', value: dashboard.projectTotal },
  { label: '进行中项目', value: dashboard.runningTotal },
  { label: '风险项目', value: dashboard.riskTotal },
  { label: '已完成项目', value: dashboard.doneTotal }
])

const chartProjects = computed(() => dashboard.projects.slice(0, 10))

async function load() {
  await dashboard.loadDashboard()
}

onMounted(async () => {
  counterValue.value = counter()
  await load()
  loopLogs.value = await eventLoopDemo()
})
</script>

<style scoped>
.demo-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.lazy-image {
  grid-column: 1 / -1;
  width: 100%;
  height: 180px;
  object-fit: cover;
  border-radius: 8px;
}
</style>

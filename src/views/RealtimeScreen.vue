<template>
  <div class="realtime-page">
    <section class="screen-header">
      <div>
        <h1>实时项目数据大屏</h1>
        <p>模拟 WebSocket 每 1 秒推送项目状态，使用 shallowRef 降低大对象响应式成本。</p>
      </div>
      <div class="screen-clock">{{ nowText }}</div>
    </section>

    <section class="screen-metrics">
      <div v-for="item in metrics" :key="item.label" class="screen-card">
        <span>{{ item.label }}</span>
        <strong>{{ item.value }}</strong>
      </div>
    </section>

    <section class="screen-grid">
      <div class="screen-panel screen-panel--wide">
        <div class="screen-panel__title">项目进度变化</div>
        <div class="realtime-bars">
          <div v-for="project in projects" :key="project.id" class="realtime-row">
            <span>{{ project.name }}</span>
            <div class="realtime-row__bar">
              <i :style="{ width: `${project.progress}%` }" />
            </div>
            <strong>{{ project.progress }}%</strong>
          </div>
        </div>
      </div>

      <div class="screen-panel">
        <div class="screen-panel__title">实时日志</div>
        <div class="log-list">
          <div v-for="log in logs" :key="log.id" class="log-line">
            <span>{{ log.time }}</span>
            <strong>{{ log.text }}</strong>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, markRaw, onMounted, onUnmounted, shallowRef, watchEffect } from 'vue'
import { useDashboardStore } from '@/stores/dashboard'
import type { Project } from '@/types/project'

interface RealtimeLog {
  id: number
  time: string
  text: string
}

class MockProjectSocket {
  private timer?: number

  connect(push: () => void) {
    this.timer = window.setInterval(push, 1000)
  }

  close() {
    if (this.timer) window.clearInterval(this.timer)
  }
}

const dashboard = useDashboardStore()
const projects = shallowRef<Project[]>([])
const logs = shallowRef<RealtimeLog[]>([])
const nowText = shallowRef('')
let frame = 0

// markRaw：模拟第三方 WebSocket 实例，不需要被 Vue 转成响应式代理。
const socket = markRaw(new MockProjectSocket())
const formatter = markRaw(new Intl.DateTimeFormat('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }))

const metrics = computed(() => {
  const risk = projects.value.filter((item) => item.status === 'risk').length
  const avg = projects.value.length
    ? Math.round(projects.value.reduce((sum, item) => sum + item.progress, 0) / projects.value.length)
    : 0
  return [
    { label: '接入项目', value: projects.value.length },
    { label: '风险告警', value: risk },
    { label: '平均进度', value: `${avg}%` },
    { label: '推送日志', value: logs.value.length }
  ]
})

function nextProjects() {
  return projects.value.map((project, index) => {
    const nextProgress = Math.min(100, project.progress + ((index % 3) + 1))
    return {
      ...project,
      progress: nextProgress,
      status: nextProgress > 92 && project.status !== 'done' ? 'risk' : project.status
    }
  })
}

function pushFrame() {
  // Promise.then 作为微任务先整理数据，再交给 requestAnimationFrame 合并渲染，减少高频更新卡顿。
  Promise.resolve().then(() => {
    window.cancelAnimationFrame(frame)
    frame = window.requestAnimationFrame(() => {
      nowText.value = formatter.format(new Date())
      projects.value = nextProjects()
      const first = projects.value[0]
      logs.value = [
        { id: Date.now(), time: nowText.value, text: `${first.name} 进度更新到 ${first.progress}%` },
        ...logs.value
      ].slice(0, 12)
    })
  })
}

watchEffect(() => {
  const riskCount = projects.value.filter((item) => item.status === 'risk').length
  if (riskCount > 0) {
    document.documentElement.style.setProperty('--screen-warn', '#f97316')
  }
})

onMounted(async () => {
  await dashboard.loadDashboard()
  projects.value = dashboard.projects.slice(0, 8)
  socket.connect(pushFrame)
  pushFrame()
})

onUnmounted(() => {
  socket.close()
  window.cancelAnimationFrame(frame)
})
</script>

<style scoped>
.realtime-page {
  min-height: calc(100vh - 96px);
  padding: 22px;
  color: #e8f2ff;
  border-radius: 8px;
  background:
    linear-gradient(120deg, rgba(14, 165, 233, 0.18), transparent 36%),
    linear-gradient(40deg, rgba(34, 197, 94, 0.14), transparent 36%),
    #101827;
}

.screen-header,
.screen-metrics,
.screen-grid {
  display: grid;
  gap: 16px;
}

.screen-header {
  grid-template-columns: 1fr auto;
  align-items: center;
}

.screen-header h1 {
  margin: 0;
  font-size: 30px;
}

.screen-header p {
  margin: 8px 0 0;
  color: #9fb0c6;
}

.screen-clock {
  font-size: 30px;
  font-weight: 800;
}

.screen-metrics {
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin-top: 18px;
}

.screen-card,
.screen-panel {
  border: 1px solid rgba(148, 163, 184, 0.24);
  border-radius: 8px;
  background: rgba(15, 23, 42, 0.74);
}

.screen-card {
  padding: 18px;
}

.screen-card span {
  color: #9fb0c6;
}

.screen-card strong {
  display: block;
  margin-top: 10px;
  font-size: 32px;
}

.screen-grid {
  grid-template-columns: minmax(0, 1.5fr) minmax(360px, 0.5fr);
  margin-top: 16px;
}

.screen-panel {
  padding: 18px;
}

.screen-panel__title {
  margin-bottom: 14px;
  font-weight: 700;
}

.realtime-bars,
.log-list {
  display: grid;
  gap: 12px;
}

.realtime-row {
  display: grid;
  grid-template-columns: 180px 1fr 56px;
  align-items: center;
  gap: 12px;
}

.realtime-row__bar {
  height: 12px;
  overflow: hidden;
  border-radius: 999px;
  background: #26364d;
}

.realtime-row__bar i {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #38bdf8, #22c55e);
  transition: width 260ms ease;
}

.log-line {
  display: grid;
  gap: 4px;
  padding: 10px;
  border-radius: 6px;
  background: rgba(148, 163, 184, 0.08);
}

.log-line span {
  color: #9fb0c6;
  font-size: 12px;
}
</style>

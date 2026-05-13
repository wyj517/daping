<template>
  <div class="page">
    <app-search-bar @search="handleSearch" @reset="handleReset">
      <el-form-item label="关键词">
        <el-input v-model="query.keyword" clearable placeholder="项目名 / 负责人" @input="debouncedSearch" />
      </el-form-item>
      <el-form-item label="状态">
        <el-select v-model="query.status" clearable placeholder="全部" style="width: 132px">
          <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="优先级">
        <el-select v-model="query.priority" clearable placeholder="全部" style="width: 132px">
          <el-option
            v-for="item in priorityOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
    </app-search-bar>

    <section class="panel table-panel">
      <div class="panel__body table-panel__body">
        <app-table :data="projectStore.list" :loading="projectStore.loading" @selection-change="selection = $event">
          <template #toolbar>
            <div class="toolbar">
              <div>
                <el-button type="primary" :icon="Plus" @click="openCreate">新增项目</el-button>
                <el-button
                  type="danger"
                  :icon="Delete"
                  :disabled="!selection.length"
                  @click="handleBatchDelete"
                >
                  批量删除
                </el-button>
              </div>
              <span class="muted">共 {{ projectStore.total }} 条</span>
            </div>
          </template>
          <el-table-column type="selection" width="48" />
          <el-table-column label="项目名称" min-width="190">
            <template #default="{ row }">
              <div v-memo="[row.id, row.name, row.progress]">
                <el-link type="primary" @click="goDetail(row.id)">{{ row.name }}</el-link>
                <el-progress :percentage="row.progress" :stroke-width="8" />
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="manager" label="负责人" width="110" />
          <el-table-column label="状态" width="110">
            <template #default="{ row }">
              <el-tag :type="statusType(row.status)">{{ statusText[row.status as ProjectStatus] }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="优先级" width="100">
            <template #default="{ row }">
              <el-tag effect="plain">{{ priorityText[row.priority as ProjectPriority] }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="startDate" label="开始时间" width="120" />
          <el-table-column prop="endDate" label="结束时间" width="120" />
          <el-table-column label="操作" width="170" fixed="right">
            <template #default="{ row }">
              <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
              <el-button link type="danger" @click="handleDelete(row.id)">删除</el-button>
            </template>
          </el-table-column>
        </app-table>
        <el-pagination
          v-model:current-page="query.page"
          v-model:page-size="query.pageSize"
          :total="projectStore.total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          @change="load"
        />
      </div>
    </section>

    <app-dialog v-model="dialogVisible" :title="editingId ? '编辑项目' : '新增项目'" :confirm-loading="saving" @confirm="submit">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="92px">
        <el-form-item label="项目名称" prop="name">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="负责人" prop="manager">
          <el-input v-model="form.manager" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="form.status">
            <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="优先级" prop="priority">
          <el-select v-model="form.priority">
            <el-option
              v-for="item in priorityOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="进度" prop="progress">
          <el-slider v-model="form.progress" :min="0" :max="100" />
        </el-form-item>
        <el-form-item label="周期">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            value-format="YYYY-MM-DD"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
          />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="form.description" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
    </app-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Delete, Plus } from '@element-plus/icons-vue'
import AppDialog from '@/components/AppDialog.vue'
import AppSearchBar from '@/components/AppSearchBar.vue'
import AppTable from '@/components/AppTable.vue'
import { useDebounce } from '@/composables/useDebounce'
import { useProjectStore } from '@/stores/project'
import type { Project, ProjectCreatePayload, ProjectPriority, ProjectQuery, ProjectStatus } from '@/types/project'
import { deepClone, shallowClone } from '@/utils/clone'
import { priorityText, statusText, statusType } from '@/utils/format'

const router = useRouter()
const projectStore = useProjectStore()
const formRef = ref<FormInstance>()
const selection = ref<Project[]>([])
const dialogVisible = ref(false)
const saving = ref(false)
const editingId = ref<number>()
const dateRange = ref<[string, string]>(['2026-05-01', '2026-10-30'])

const defaultForm: ProjectCreatePayload = {
  name: '',
  manager: '',
  status: 'pending',
  priority: 'medium',
  progress: 0,
  startDate: '2026-05-01',
  endDate: '2026-10-30',
  description: ''
}

const form = reactive<ProjectCreatePayload>(deepClone(defaultForm))
const query = reactive<ProjectQuery>({ page: 1, pageSize: 10, keyword: '', status: '', priority: '' })

const statusOptions: Array<{ label: string; value: ProjectStatus }> = [
  { label: '待启动', value: 'pending' },
  { label: '进行中', value: 'running' },
  { label: '已完成', value: 'done' },
  { label: '有风险', value: 'risk' }
]

const priorityOptions: Array<{ label: string; value: ProjectPriority }> = [
  { label: '低', value: 'low' },
  { label: '中', value: 'medium' },
  { label: '高', value: 'high' }
]

const rules: FormRules<ProjectCreatePayload> = {
  name: [{ required: true, message: '请输入项目名称', trigger: 'blur' }],
  manager: [{ required: true, message: '请输入负责人', trigger: 'blur' }]
}

// 高阶函数：生成不同字段的匹配器，真实项目可扩展为动态过滤器工厂。
function createMatcher<T extends ProjectStatus | ProjectPriority>(target: T) {
  return (value: T) => value === target
}
const isRisk = createMatcher<ProjectStatus>('risk')

async function load() {
  await projectStore.loadProjects(shallowClone(query))
}

const debouncedSearch = useDebounce(() => {
  query.page = 1
  void load()
}, 360)

function handleSearch() {
  query.page = 1
  void load()
}

function handleReset() {
  Object.assign(query, { page: 1, pageSize: 10, keyword: '', status: '', priority: '' })
  void load()
}

function resetForm() {
  Object.assign(form, deepClone(defaultForm))
  dateRange.value = [form.startDate, form.endDate]
  editingId.value = undefined
}

function openCreate() {
  resetForm()
  dialogVisible.value = true
}

function openEdit(project: Project) {
  const draft = deepClone(project)
  Object.assign(form, draft)
  dateRange.value = [draft.startDate, draft.endDate]
  editingId.value = project.id
  dialogVisible.value = true
}

async function submit() {
  await formRef.value?.validate()
  saving.value = true
  try {
    form.startDate = dateRange.value[0]
    form.endDate = dateRange.value[1]
    if (editingId.value) {
      await projectStore.update({ id: editingId.value, ...form })
      ElMessage.success(isRisk(form.status) ? '项目已更新，请持续关注风险' : '项目已更新')
    } else {
      await projectStore.create(form)
      ElMessage.success('项目已创建')
    }
    dialogVisible.value = false
    await load()
  } finally {
    saving.value = false
  }
}

async function handleDelete(id: number) {
  await ElMessageBox.confirm('确认删除该项目？', '删除确认', { type: 'warning' })
  await projectStore.remove([id])
  ElMessage.success('删除成功')
  await load()
}

async function handleBatchDelete() {
  await ElMessageBox.confirm(`确认删除 ${selection.value.length} 个项目？`, '批量删除', { type: 'warning' })
  await projectStore.remove(selection.value.map((item) => item.id))
  ElMessage.success('批量删除成功')
  await load()
}

function goDetail(id: number) {
  void router.push(`/projects/${id}`)
}

watch([() => query.status, () => query.priority], () => {
  query.page = 1
  void load()
})

onMounted(load)
</script>

<style scoped>
.table-panel {
  flex: 1;
}

.table-panel__body {
  display: flex;
  height: calc(100vh - 230px);
  min-height: 560px;
  flex-direction: column;
  gap: 14px;
}
</style>

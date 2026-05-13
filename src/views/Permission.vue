<template>
  <div class="page">
    <section class="metric-grid">
      <div v-for="role in roleCards" :key="role.value" class="metric-card">
        <div class="metric-card__label">{{ role.label }}</div>
        <div class="metric-card__value">{{ role.count }}</div>
      </div>
    </section>

    <section class="two-column">
      <div class="panel">
        <div class="panel__header">
          <strong>用户列表</strong>
        </div>
        <div class="panel__body">
          <el-table :data="pageData?.users ?? []" border>
            <el-table-column prop="username" label="用户名" />
            <el-table-column prop="nickname" label="昵称" />
            <el-table-column label="角色">
              <template #default="{ row }">
                <el-tag>{{ roleLabel[row.role as Role] }}</el-tag>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>

      <div class="panel">
        <div class="panel__header">
          <strong>动态菜单预览</strong>
        </div>
        <div class="panel__body">
          <el-segmented v-model="previewRole" :options="roleOptionsForSegment" />
          <div class="menu-preview">
            <div v-for="item in accessibleMenus" :key="item.path" class="list-line">
              <strong>{{ item.meta?.title }}</strong>
              <span class="muted">{{ item.path }}</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="panel">
      <div class="panel__header">
        <strong>权限配置</strong>
        <el-button type="primary" :icon="Check" @click="savePermission">保存配置</el-button>
      </div>
      <div class="panel__body role-config">
        <div v-for="role in pageData?.roleOptions ?? []" :key="role.value" class="role-config__item">
          <div>
            <strong>{{ role.label }}</strong>
            <div class="muted">{{ role.value }}</div>
          </div>
          <el-checkbox-group v-model="selectedPermissionMap[role.value]">
            <el-checkbox
              v-for="permission in pageData?.permissions ?? []"
              :key="permission.id"
              :label="permission.id"
            >
              {{ permission.label }}
            </el-checkbox>
          </el-checkbox-group>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Check } from '@element-plus/icons-vue'
import { fetchPermissionPage } from '@/api/user'
import { getAccessibleMenu } from '@/router/permission'
import type { PermissionItem, Role, RoleOption, User } from '@/types/user'

type PermissionPageData = {
  users: User[]
  permissions: PermissionItem[]
  roleOptions: RoleOption[]
}

const roleLabel: Record<Role, string> = {
  admin: '管理员',
  manager: '项目经理',
  viewer: '观察者'
}

// Utility Types 示例：Partial + Record 表示某些角色可能还没初始化权限数组。
const selectedPermissionMap = reactive<Partial<Record<Role, string[]>>>({})
const previewRole = ref<Role>('admin')
const pageData = ref<PermissionPageData>()

const roleOptionsForSegment = computed(() =>
  (pageData.value?.roleOptions ?? []).map((item) => ({ label: item.label, value: item.value }))
)

const roleCards = computed(() =>
  (pageData.value?.roleOptions ?? []).map((role) => ({
    value: role.value,
    label: role.label,
    count: pageData.value?.users.filter((user) => user.role === role.value).length ?? 0
  }))
)

const accessibleMenus = computed(() => getAccessibleMenu(previewRole.value))

async function load() {
  const result = await fetchPermissionPage()
  pageData.value = result.data
  result.data.roleOptions.forEach((role) => {
    selectedPermissionMap[role.value] = [...role.permissions]
  })
}

function savePermission() {
  ElMessage.success('mock 权限配置已保存，实际项目会提交到后端后重新生成动态路由')
}

onMounted(load)
</script>

<style scoped>
.menu-preview {
  margin-top: 16px;
}

.role-config {
  display: grid;
  gap: 18px;
}

.role-config__item {
  display: grid;
  grid-template-columns: 180px 1fr;
  gap: 18px;
  padding-bottom: 18px;
  border-bottom: 1px solid var(--border-color);
}

.role-config__item:last-child {
  padding-bottom: 0;
  border-bottom: 0;
}
</style>

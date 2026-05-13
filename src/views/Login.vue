<template>
  <main class="login-page">
    <section class="login-panel">
      <div class="login-panel__copy">
        <h1>Smart Project Dashboard</h1>
        <p>项目管理后台 + 实时数据大屏练习项目</p>
      </div>
      <el-form ref="formRef" :model="form" :rules="rules" label-position="top" class="login-form">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" placeholder="admin / manager / viewer" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="form.password" type="password" show-password placeholder="admin123" />
        </el-form-item>
        <el-button class="login-form__submit" type="primary" :loading="loading" @click="handleLogin">
          登录
        </el-button>
        <div class="login-form__tips">
          admin/admin123, manager/manager123, viewer/viewer123
        </div>
      </el-form>
    </section>
  </main>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage } from 'element-plus'
import { setupDynamicRoutes } from '@/router/permission'
import { useUserStore } from '@/stores/user'
import type { LoginPayload } from '@/types/user'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const formRef = ref<FormInstance>()
const loading = ref(false)

const form = reactive<LoginPayload>({
  username: 'admin',
  password: 'admin123'
})

const rules: FormRules<LoginPayload> = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

async function handleLogin() {
  await formRef.value?.validate()
  loading.value = true
  try {
    const user = await userStore.login(form)
    setupDynamicRoutes(user.role)
    ElMessage.success('登录成功')
    await router.replace((route.query.redirect as string) || '/dashboard')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  display: grid;
  min-height: 100vh;
  place-items: center;
  background:
    linear-gradient(135deg, rgba(37, 99, 235, 0.12), transparent 40%),
    linear-gradient(45deg, rgba(20, 184, 166, 0.14), transparent 45%),
    #eef3f8;
}

.login-panel {
  display: grid;
  width: min(880px, calc(100vw - 48px));
  grid-template-columns: 1fr 380px;
  overflow: hidden;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 24px 80px rgba(25, 39, 60, 0.16);
}

.login-panel__copy {
  padding: 56px;
  background: #17212f;
  color: #ffffff;
}

.login-panel__copy h1 {
  margin: 0;
  font-size: 34px;
  line-height: 1.18;
}

.login-panel__copy p {
  margin-top: 16px;
  color: #d3dce8;
}

.login-form {
  padding: 42px 34px;
}

.login-form__submit {
  width: 100%;
}

.login-form__tips {
  margin-top: 14px;
  color: var(--text-secondary);
  font-size: 12px;
  line-height: 1.6;
}
</style>

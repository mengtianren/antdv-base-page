<template>
  <div class="modal-editor">
    <a-card size="small" title="弹窗设置" style="margin-bottom:16px">
      <a-row :gutter="16">
        <a-col :span="8">
          <a-form-item label="标题" :colon="false">
            <a-input v-model:value="local.config.title" @update:value="emitChange" />
          </a-form-item>
        </a-col>
        <a-col :span="8">
          <a-form-item label="宽度" :colon="false">
            <a-input-number v-model:value="local.config.width" @update:value="emitChange" :min="300" style="width:100%" />
          </a-form-item>
        </a-col>
        <a-col :span="8">
          <a-form-item label="隐藏弹窗" :colon="false">
            <a-switch v-model:checked="(local as any).hide" @update:checked="emitChange" />
          </a-form-item>
        </a-col>
      </a-row>
      <a-row :gutter="16">
        <a-col :span="12">
          <a-form-item label="Modal 额外属性 (JSON)" :colon="false">
            <a-textarea v-model:value="modalExtraStr" @update:value="updateModalExtra" placeholder='{"maskClosable": false}' :rows="2" />
          </a-form-item>
        </a-col>
      </a-row>
    </a-card>

    <a-card size="small" title="表单设置" style="margin-bottom:16px">
      <a-row :gutter="16">
        <a-col :span="12">
          <a-form-item label="labelCol (JSON)" :colon="false">
            <a-textarea v-model:value="labelColStr" @update:value="updateLabelCol" placeholder='{"span": 4}' :rows="2" />
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="wrapperCol (JSON)" :colon="false">
            <a-textarea v-model:value="wrapperColStr" @update:value="updateWrapperCol" placeholder='{"span": 20}' :rows="2" />
          </a-form-item>
        </a-col>
      </a-row>
      <a-row :gutter="16">
        <a-col :span="12">
          <a-form-item label="Form 额外属性 (JSON)" :colon="false">
            <a-textarea v-model:value="formExtraStr" @update:value="updateFormExtra" placeholder='{"layout": "horizontal"}' :rows="2" />
          </a-form-item>
        </a-col>
      </a-row>
    </a-card>

    <a-card size="small" title="表单字段">
      <a-button type="dashed" block @click="addField" style="margin-bottom:12px">+ 添加表单字段</a-button>
      <div v-for="(field, idx) in local.form.fields" :key="idx" class="field-block">
        <a-space style="float:right;margin-bottom:4px">
          <a-button size="small" @click="moveField(idx, -1)" :disabled="idx===0" type="text">↑</a-button>
          <a-button size="small" @click="moveField(idx, 1)" :disabled="idx===local.form.fields.length-1" type="text">↓</a-button>
          <a-button size="small" danger type="text" @click="removeField(idx)">删除</a-button>
        </a-space>
        <FormFieldEdit :field="field" @update:field="(f: any) => updateField(idx, f)" />
      </div>
      <a-empty v-if="!local.form.fields.length" description="暂无表单字段" style="margin-top:24px" />
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
import type { IModalProps, IModalFormItemPropsConfig } from '@/types'
import FormFieldEdit from './FormFieldEdit.vue'

const props = defineProps<{ modal: IModalProps }>()
const emit = defineEmits<{ 'update:modal': [IModalProps] }>()

const local = reactive<IModalProps>(JSON.parse(JSON.stringify(props.modal)))
const modalExtraStr = ref('')
const labelColStr = ref('')
const wrapperColStr = ref('')
const formExtraStr = ref('')

function safeUpdateRef(target: { value: string }, incoming: any) {
  if (!incoming || typeof incoming !== 'object' || Object.keys(incoming).length === 0) {
    if (!target.value || target.value === '{}') target.value = ''
    return
  }
  const formatted = JSON.stringify(incoming, null, 2)
  if (!target.value) {
    target.value = formatted
    return
  }
  try {
    const current = JSON.parse(target.value)
    if (JSON.stringify(current) !== JSON.stringify(incoming)) {
      target.value = formatted
    }
  } catch {
    // user is typing invalid JSON — keep it
  }
}

function syncJsonFields() {
  const m = props.modal
  const config = m.config || {}
  const { title, width, ...rest } = config as any
  safeUpdateRef(modalExtraStr, rest)
  safeUpdateRef(labelColStr, m.form?.config?.labelCol)
  safeUpdateRef(wrapperColStr, m.form?.config?.wrapperCol)
  const formRest = { ...(m.form?.config || {}) }
  delete formRest.labelCol
  delete formRest.wrapperCol
  safeUpdateRef(formExtraStr, formRest)
}

syncJsonFields()

watch(() => props.modal, (v) => {
  Object.assign(local, JSON.parse(JSON.stringify(v)))
  syncJsonFields()
}, { deep: true })

function emitChange() {
  emit('update:modal', JSON.parse(JSON.stringify(local)))
}

function applyJsonToField(text: string, apply: (parsed: any) => void) {
  try {
    apply(JSON.parse(text || '{}'))
  } catch {
    // invalid JSON while typing — don't change anything
  }
}

function updateModalExtra() {
  applyJsonToField(modalExtraStr.value, (extra) => {
    local.config = { ...local.config, ...extra }
  })
  emitChange()
}

function updateLabelCol() {
  applyJsonToField(labelColStr.value, (lc) => {
    local.form.config = { ...local.form.config, labelCol: lc }
  })
  emitChange()
}

function updateWrapperCol() {
  applyJsonToField(wrapperColStr.value, (wc) => {
    local.form.config = { ...local.form.config, wrapperCol: wc }
  })
  emitChange()
}

function updateFormExtra() {
  applyJsonToField(formExtraStr.value, (extra) => {
    local.form.config = { ...local.form.config, ...extra }
  })
  emitChange()
}

function addField() {
  local.form.fields.push({ name: '', type: 'input', label: '', span: 24 } as any)
  emitChange()
}

function removeField(idx: number) {
  local.form.fields.splice(idx, 1)
  emitChange()
}

function moveField(idx: number, dir: number) {
  const target = idx + dir
  if (target < 0 || target >= local.form.fields.length) return;
  [local.form.fields[idx], local.form.fields[target]] = [local.form.fields[target], local.form.fields[idx]]
  emitChange()
}

function updateField(idx: number, field: IModalFormItemPropsConfig) {
  local.form.fields[idx] = field as any
  emitChange()
}
</script>

<style scoped>
.field-block {
  border: 1px solid #f0f0f0;
  border-radius: 6px;
  padding: 12px;
  margin-bottom: 12px;
}
</style>

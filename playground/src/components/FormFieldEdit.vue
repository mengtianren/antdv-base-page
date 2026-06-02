<template>
  <div>
    <!-- Row 1: type, name, label, span, disabled, defaultValue -->
    <a-row :gutter="12">
      <a-col :span="4">
        <a-form-item label="type" :colon="false" style="margin-bottom:8px">
          <a-select v-model:value="local.type" @update:value="onTypeChange" :options="typeOpts" size="small" />
        </a-form-item>
      </a-col>
      <a-col :span="5">
        <a-form-item label="name" :colon="false" style="margin-bottom:8px">
          <a-input v-model:value="local.name" @update:value="emitChange" size="small" />
        </a-form-item>
      </a-col>
      <a-col :span="5">
        <a-form-item label="label" :colon="false" style="margin-bottom:8px">
          <a-input v-model:value="local.label" @update:value="emitChange" size="small" />
        </a-form-item>
      </a-col>
      <a-col :span="3">
        <a-form-item label="span" :colon="false" style="margin-bottom:8px">
          <a-input-number v-model:value="local.span" @update:value="emitChange" size="small" :min="1" :max="24" style="width:100%" />
        </a-form-item>
      </a-col>
      <a-col :span="3">
        <a-form-item label="disabled" :colon="false" style="margin-bottom:8px">
          <a-switch v-model:checked="local.disabled" @update:checked="emitChange" size="small" />
        </a-form-item>
      </a-col>
      <a-col :span="4">
        <a-form-item label="defaultValue" :colon="false" style="margin-bottom:8px">
          <a-input v-model:value="defaultValueStr" @update:value="updateDefaultValue" size="small" />
        </a-form-item>
      </a-col>
    </a-row>

    <!-- Collapsible: FormItemProps -->
    <a-collapse ghost style="margin:4px 0 8px 4px">
      <a-collapse-panel key="formItem" header="FormItemProps 属性">
        <a-row :gutter="12">
          <a-col :span="6">
            <a-form-item label="required" :colon="false" style="margin-bottom:8px">
              <a-switch v-model:checked="local.required" @update:checked="emitChange" size="small" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="colon" :colon="false" style="margin-bottom:8px">
              <a-switch v-model:checked="local.colon" @update:checked="emitChange" size="small" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="labelAlign" :colon="false" style="margin-bottom:8px">
              <a-select v-model:value="local.labelAlign" @update:value="emitChange" size="small" :options="labelAlignOpts" allowClear placeholder="默认" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="hasFeedback" :colon="false" style="margin-bottom:8px">
              <a-switch v-model:checked="local.hasFeedback" @update:checked="emitChange" size="small" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="12">
          <a-col :span="8">
            <a-form-item label="help" :colon="false" style="margin-bottom:8px">
              <a-input v-model:value="local.help" @update:value="emitChange" size="small" placeholder="帮助文本" />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="extra" :colon="false" style="margin-bottom:8px">
              <a-input v-model:value="local.extra" @update:value="emitChange" size="small" placeholder="额外提示" />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="tooltip" :colon="false" style="margin-bottom:8px">
              <a-input v-model:value="local.tooltip" @update:value="emitChange" size="small" placeholder="标签提示" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="12">
          <a-col :span="8">
            <a-form-item label="validateTrigger" :colon="false" style="margin-bottom:8px">
              <a-select v-model:value="local.validateTrigger" @update:value="emitChange" size="small" mode="multiple" :options="validateTriggerOpts" allowClear placeholder="默认" />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="validateStatus" :colon="false" style="margin-bottom:8px">
              <a-select v-model:value="local.validateStatus" @update:value="emitChange" size="small" :options="validateStatusOpts" allowClear placeholder="默认" />
            </a-form-item>
          </a-col>
          <a-col :span="8">
            <a-form-item label="hidden" :colon="false" style="margin-bottom:8px">
              <a-switch v-model:checked="local.hidden" @update:checked="emitChange" size="small" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-form-item label="rules (JSON)" :colon="false" style="margin-bottom:4px">
          <a-textarea v-model:value="rulesStr" @update:value="updateRules" size="small" placeholder='[{ "required": true, "message": "必填" }]' :rows="2" />
        </a-form-item>
      </a-collapse-panel>
    </a-collapse>

    <!-- select / treeselect options -->
    <div v-if="local.type === 'select' || local.type === 'treeselect'" style="margin-left:12px">
      <a-form-item label="options 选项列表" :colon="false" style="margin-bottom:8px">
        <div v-for="(opt, oi) in selectOpts" :key="oi" style="margin-bottom:4px">
          <a-space>
            <a-input v-model:value="opt.value" @update:value="updateSelectOpts" size="small" placeholder="value" style="width:120px" />
            <a-input v-model:value="opt.label" @update:value="updateSelectOpts" size="small" placeholder="label" style="width:120px" />
            <a-button size="small" danger type="text" @click="removeSelectOpt(oi)">×</a-button>
          </a-space>
        </div>
        <a-button size="small" type="link" @click="addSelectOpt">+ 添加选项</a-button>
      </a-form-item>
    </div>

    <!-- type-specific config JSON (input/textarea/number/select/switch/datepicker/rangepicker/treeselect) -->
    <div v-if="showConfigField" style="margin-left:12px">
      <a-form-item :label="`config (${local.type}Props)`" :colon="false" style="margin-bottom:8px">
        <a-textarea v-model:value="configStr" @update:value="updateConfig" size="small" placeholder="{}" :rows="2" />
      </a-form-item>
    </div>

    <!-- component type: component (required) + config -->
    <div v-if="local.type === 'component'" style="margin-left:12px">
      <a-row :gutter="12">
        <a-col :span="12">
          <a-form-item label="component (组件名)" :colon="false" style="margin-bottom:8px">
            <a-input v-model:value="componentName" @update:value="(v: string) => { componentName = v; emitChange() }" size="small" placeholder="全局注册的组件名" />
          </a-form-item>
        </a-col>
      </a-row>
      <a-form-item label="config (Record<string, any>)" :colon="false" style="margin-bottom:8px">
        <a-textarea v-model:value="configStr" @update:value="updateConfig" size="small" placeholder="{}" :rows="2" />
      </a-form-item>
    </div>

    <!-- dependsOn -->
    <a-row :gutter="12" style="margin-left:4px">
      <a-col :span="8">
        <a-form-item label="dependsOn.path (逗号分隔)" :colon="false" style="margin-bottom:8px">
          <a-input v-model:value="dependsOnPathStr" @update:value="updateDependsOn" size="small" placeholder="如: type" />
        </a-form-item>
      </a-col>
      <a-col :span="8">
        <a-form-item label="dependsOn.value" :colon="false" style="margin-bottom:8px">
          <a-input v-model:value="dependsOnValueStr" @update:value="updateDependsOn" size="small" placeholder="条件值" />
        </a-form-item>
      </a-col>
    </a-row>

    <!-- callback -->
    <a-collapse ghost style="margin:4px 0 8px 4px">
      <a-collapse-panel key="callback" header="callback (函数，需在代码中实现)">
        <a-textarea
          v-model:value="callbackDesc"
          @update:value="onCallbackDescChange"
          size="small"
          placeholder="描述回调逻辑&#10;签名: (formData: Record<string,any>, field: IModalFormItemPropsConfig, oldValue?: any, newValue?: any) => void"
          :rows="2"
        />
      </a-collapse-panel>
    </a-collapse>

    <!-- watch -->
    <a-collapse ghost style="margin:4px 0 8px 4px">
      <a-collapse-panel key="watch" header="watch (需在代码中实现 callback 函数)">
        <a-row :gutter="12">
          <a-col :span="12">
            <a-form-item label="watch.key (逗号分隔)" :colon="false" style="margin-bottom:8px">
              <a-input v-model:value="watchKeysStr" @update:value="onWatchChange" size="small" placeholder="如: status, type" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-form-item label="watch.callback 描述" :colon="false" style="margin-bottom:4px">
          <a-textarea
            v-model:value="watchCallbackDesc"
            @update:value="onWatchChange"
            size="small"
            placeholder="描述监听回调逻辑&#10;签名: (value: any) => void"
            :rows="2"
          />
        </a-form-item>
      </a-collapse-panel>
    </a-collapse>

    <!-- nested fields for object/array -->
    <div v-if="local.type === 'object' || local.type === 'array'" style="margin-left:12px;border-left:2px solid #1677ff;padding-left:12px">
      <a-button type="dashed" size="small" block @click="addNestedField" style="margin-bottom:8px">+ 添加子字段</a-button>
      <div v-for="(nf, ni) in nestedFields" :key="ni" style="margin-bottom:12px;background:#fafafa;padding:8px;border-radius:4px">
        <a-space style="float:right">
          <a-button size="small" danger type="text" @click="removeNestedField(ni)">删除子字段</a-button>
        </a-space>
        <FormFieldEdit :field="nf" @update:field="(f: any) => updateNestedField(ni, f)" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, computed, ref, watch } from 'vue'
import type { IModalFormItemPropsConfig } from '@/types'
import { FORM_FIELD_TYPES } from '../types'

const props = defineProps<{ field: IModalFormItemPropsConfig }>()
const emit = defineEmits<{ 'update:field': [IModalFormItemPropsConfig] }>()

const local = reactive<any>(JSON.parse(JSON.stringify(props.field)))
const typeOpts = FORM_FIELD_TYPES.map(t => ({ value: t.value, label: t.label }))

const labelAlignOpts = [
  { value: 'left', label: 'left' },
  { value: 'right', label: 'right' },
]
const validateTriggerOpts = [
  { value: 'change', label: 'change' },
  { value: 'blur', label: 'blur' },
  { value: 'submit', label: 'submit' },
]
const validateStatusOpts = [
  { value: 'success', label: 'success' },
  { value: 'warning', label: 'warning' },
  { value: 'error', label: 'error' },
  { value: 'validating', label: 'validating' },
]

const selectOpts = reactive<Array<{ value: string | number; label: string }>>(
  (props.field as any)?.config?.options ? JSON.parse(JSON.stringify((props.field as any).config.options)) : []
)

const nestedFields = reactive<IModalFormItemPropsConfig[]>(
  (props.field as any)?.fields ? JSON.parse(JSON.stringify((props.field as any).fields)) : []
)

const defaultValueStr = ref(props.field.defaultValue != null ? String(props.field.defaultValue) : '')
const configStr = ref('')
const rulesStr = ref(props.field.rules ? JSON.stringify(props.field.rules, null, 2) : '')

const dependsOnPathStr = ref(props.field.dependsOn?.path?.join(',') ?? '')
const dependsOnValueStr = ref(props.field.dependsOn?.value ?? '')

const componentName = ref((props.field as any)?.component ?? '')

const callbackDesc = ref(props.field.callback ? '(函数)' : '')
const watchKeysStr = ref(props.field.watch?.key?.join(',') ?? '')
const watchCallbackDesc = ref(props.field.watch?.callback ? '(函数)' : '')

function syncExtras() {
  const config = (props.field as any)?.config
  if (config && typeof config === 'object') {
    const { options, ...rest } = config
    const formatted = JSON.stringify(rest, null, 2)
    // only overwrite if it's meaningfully different (don't clear while user is typing)
    if (configStr.value) {
      try {
        const current = JSON.parse(configStr.value)
        if (JSON.stringify(current) !== JSON.stringify(rest)) {
          configStr.value = formatted
        }
      } catch {
        // user is mid-typing invalid JSON — don't overwrite
      }
    } else if (formatted !== '{}') {
      configStr.value = formatted
    }
  } else if (!config && configStr.value === '{}') {
    configStr.value = ''
  }
  if (props.field.type === 'select' || props.field.type === 'treeselect') {
    selectOpts.length = 0
    if (config?.options) {
      selectOpts.push(...JSON.parse(JSON.stringify(config.options)))
    }
  }
  if (props.field.type === 'object' || props.field.type === 'array') {
    nestedFields.length = 0
    if ((props.field as any)?.fields) {
      nestedFields.push(...JSON.parse(JSON.stringify((props.field as any).fields)))
    }
  }
  if (props.field.type === 'component') {
    componentName.value = (props.field as any)?.component ?? ''
    if (config && typeof config === 'object') {
      const formatted = JSON.stringify(config, null, 2)
      if (configStr.value) {
        try {
          const current = JSON.parse(configStr.value)
          if (JSON.stringify(current) !== JSON.stringify(config)) {
            configStr.value = formatted
          }
        } catch {}
      } else if (formatted !== '{}') {
        configStr.value = formatted
      }
    } else if (!config && configStr.value === '{}') {
      configStr.value = ''
    }
  }
  defaultValueStr.value = props.field.defaultValue != null ? String(props.field.defaultValue) : ''
  // rulesStr: don't overwrite while user is typing
  if (props.field.rules && Array.isArray(props.field.rules)) {
    const formatted = JSON.stringify(props.field.rules, null, 2)
    if (rulesStr.value) {
      try {
        const current = JSON.parse(rulesStr.value)
        if (JSON.stringify(current) !== JSON.stringify(props.field.rules)) {
          rulesStr.value = formatted
        }
      } catch {}
    } else {
      rulesStr.value = formatted
    }
  } else if (!props.field.rules && (rulesStr.value === '[]' || rulesStr.value === '')) {
    rulesStr.value = ''
  }
  dependsOnPathStr.value = props.field.dependsOn?.path?.join(',') ?? ''
  dependsOnValueStr.value = props.field.dependsOn?.value ?? ''
  callbackDesc.value = props.field.callback ? '(函数)' : ''
  watchKeysStr.value = props.field.watch?.key?.join(',') ?? ''
  watchCallbackDesc.value = props.field.watch?.callback ? '(函数)' : ''
}

syncExtras()

watch(() => props.field, () => {
  Object.assign(local, JSON.parse(JSON.stringify(props.field)))
  syncExtras()
}, { deep: true })

const showConfigField = computed(() =>
  !['object', 'array', 'component'].includes(local.type)
)

function emitChange() {
  const result: any = { ...local }

  // rules (FormItemProps)
  try {
    const parsed = JSON.parse(rulesStr.value || '[]')
    if (Array.isArray(parsed) && parsed.length > 0) {
      result.rules = parsed
    } else {
      delete result.rules
    }
  } catch {
    // invalid JSON while typing — keep previous rules
    result.rules = (props.field as any)?.rules
  }

  // dependsOn
  if (dependsOnPathStr.value || dependsOnValueStr.value) {
    result.dependsOn = {
      path: dependsOnPathStr.value.split(',').map(k => k.trim()).filter(Boolean),
      value: dependsOnValueStr.value,
    }
  } else {
    delete result.dependsOn
  }

  // callback (function placeholder — must be replaced in actual code)
  if (callbackDesc.value && callbackDesc.value !== '(函数)') {
    // store as metadata only; real function must be wired in code
    result.callbackDesc = callbackDesc.value
  } else {
    delete result.callbackDesc
    delete result.callback
  }

  // watch — key matches type exactly; callback is function placeholder
  const watchKeys = watchKeysStr.value.split(',').map(k => k.trim()).filter(Boolean)
  if (watchKeys.length > 0 || (watchCallbackDesc.value && watchCallbackDesc.value !== '(函数)')) {
    result.watch = {
      key: watchKeys,
      // callback must be replaced with actual function in code
      ...(watchCallbackDesc.value && watchCallbackDesc.value !== '(函数)' ? { callbackDesc: watchCallbackDesc.value } : {}),
    }
  } else {
    delete result.watch
  }

  // type-specific config
  if (local.type === 'component') {
    result.component = componentName.value || undefined
    try {
      const parsedConfig = JSON.parse(configStr.value || '{}')
      if (typeof parsedConfig === 'object' && Object.keys(parsedConfig).length > 0) {
        result.config = parsedConfig
      } else {
        delete result.config
      }
    } catch {
      // invalid JSON while typing — keep previous config
      result.config = (props.field as any)?.config
    }
  } else if (showConfigField.value || local.type === 'select' || local.type === 'treeselect') {
    try {
      const parsedConfig = JSON.parse(configStr.value || '{}')
      if (local.type === 'select' || local.type === 'treeselect') {
        parsedConfig.options = [...selectOpts]
      }
      if (typeof parsedConfig === 'object' && Object.keys(parsedConfig).length > 0) {
        result.config = parsedConfig
      } else {
        delete result.config
      }
    } catch {
      // invalid JSON while typing — keep previous config, update options only
      result.config = (props.field as any)?.config
      if (local.type === 'select' || local.type === 'treeselect') {
        if (result.config && typeof result.config === 'object') {
          result.config = { ...result.config, options: [...selectOpts] }
        }
      }
    }
  }

  // nested fields for object/array
  if (local.type === 'object' || local.type === 'array') {
    result.fields = [...nestedFields]
  } else {
    delete result.fields
  }

  // defaultValue
  if (defaultValueStr.value !== '') {
    const dv = defaultValueStr.value
    if (dv === 'true') result.defaultValue = true
    else if (dv === 'false') result.defaultValue = false
    else if (!isNaN(Number(dv)) && dv !== '') result.defaultValue = Number(dv)
    else result.defaultValue = dv
  } else {
    result.defaultValue = undefined
  }

  // clean up empty FormItemProps strings
  if (!result.help) delete result.help
  if (!result.extra) delete result.extra
  if (!result.tooltip) delete result.tooltip
  if (!result.labelAlign) delete result.labelAlign

  emit('update:field', result as IModalFormItemPropsConfig)
}

function onTypeChange() {
  configStr.value = ''
  if (local.type === 'object' || local.type === 'array') {
    delete (local as any).config
  }
  emitChange()
}

function updateConfig() { emitChange() }
function updateDefaultValue() { emitChange() }
function updateDependsOn() { emitChange() }
function updateRules() { emitChange() }
function onCallbackDescChange() { emitChange() }
function onWatchChange() { emitChange() }

function addSelectOpt() { selectOpts.push({ value: '', label: '' }); emitChange() }
function removeSelectOpt(idx: number) { selectOpts.splice(idx, 1); emitChange() }
function updateSelectOpts() { emitChange() }

function addNestedField() {
  nestedFields.push({ name: '', type: 'input', label: '', span: 24 } as any)
  emitChange()
}
function removeNestedField(idx: number) { nestedFields.splice(idx, 1); emitChange() }
function updateNestedField(idx: number, f: IModalFormItemPropsConfig) {
  nestedFields[idx] = f as any
  emitChange()
}
</script>

<style scoped>
:deep(.ant-collapse-header) {
  font-size: 12px !important;
  padding: 4px 0 !important;
}
</style>

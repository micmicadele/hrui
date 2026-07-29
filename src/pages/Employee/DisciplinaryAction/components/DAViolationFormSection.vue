<script setup>
import CardContainer from "src/components/CardContainer.vue";
import EmployeeSelectorAll from "src/components/Selectors/EmployeeSelectorAll.vue";
import { useQuasar } from "quasar";

defineProps({
  formData: Object,
  description: String,
  detail: String,
  memoFrom: String,
  memoServed: String,
  penaltyOptions: Array,
  penaltyValue: [String, Number],
  remarks: String,
  selectedViolation: String,
  violationDate: String,
  violationOptions: Array,
});

const emit = defineEmits([
  "filter-penalties",
  "update:description",
  "update:detail",
  "update:penaltyValue",
  "update:remarks",
  "update:selectedViolation",
  "update:violationDate",
]);

const $q = useQuasar();
</script>

<template>
  <CardContainer>
    <p class="text-subtitle2">Violation Information</p>
    <div class="row">
      <EmployeeSelectorAll
        :data="formData"
        :css="'col-xs-12 col-md-4'"
        :customLabel="'Employee'"
      />

      <q-input
        readonly
        outlined
        class="col-xs-12 col-md-4 q-pa-md"
        label="Memorandum From"
        :model-value="memoFrom"
      />
      <q-input
        outlined
        readonly
        class="col-xs-12 col-md-4 q-pa-md"
        label="Memo Served on"
        :model-value="memoServed"
      />
      <q-input
        outlined
        readonly
        class="col-xs-12 col-md-4 q-pa-md"
        label="Date of Violation"
        :model-value="violationDate"
        mask="####-##-##"
        fill-mask
        @update:model-value="emit('update:violationDate', $event)"
      >
        <template #append>
          <q-icon name="event" class="cursor-pointer">
            <q-popup-proxy
              cover
              transition-show="scale"
              transition-hide="scale"
            >
              <q-date
                :model-value="violationDate"
                mask="YYYY-MM-DD"
                @update:model-value="emit('update:violationDate', $event)"
              >
                <div class="row items-center justify-end">
                  <q-btn v-close-popup label="Close" color="primary" flat />
                </div>
              </q-date>
            </q-popup-proxy>
          </q-icon>
        </template>
      </q-input>

      <q-input
        list="violation"
        id="violation"
        name="violation"
        class="col-xs-12 col-md-4 q-pa-md q-pb-md"
        outlined
        label="Violation"
        :model-value="selectedViolation"
        @update:model-value="emit('update:selectedViolation', $event)"
      />
      <datalist id="violation">
        <option
          v-for="violation in violationOptions"
          :key="violation.value"
          :value="violation.value"
        >
          {{ violation.label }}
        </option>
      </datalist>

      <q-select
        outlined
        class="col-xs-12 col-md-4 q-py-md q-px-md"
        :options="penaltyOptions"
        label="Penalty"
        :model-value="penaltyValue"
        option-label="label"
        option-value="value"
        emit-value
        map-options
        use-input
        fill-input
        hide-selected
        clearable
        new-value-mode="add"
        @update:model-value="emit('update:penaltyValue', $event)"
        @filter="(val, update, abort) => emit('filter-penalties', { val, update, abort })"
      />
      <q-separator />
      <q-editor
        placeholder="Please enter description"
        class="col-12 q-pa-md"
        :model-value="description"
        @update:model-value="emit('update:description', $event)"
        :toolbar="[
          [
            {
              label: $q.lang.editor.align,
              icon: $q.iconSet.editor.align,
              fixedLabel: true,
              list: 'only-icons',
              options: ['left', 'center', 'right', 'justify'],
            },
          ],
          [
            'bold',
            'italic',
            'strike',
            'underline',
            'subscript',
            'superscript',
          ],
          ['quote', 'unordered', 'ordered', 'indent', 'outdent'],
        ]"
      />

      <q-input
        outlined
        type="textarea"
        class="col-12 q-mt-sm"
        label="Particulars"
        :model-value="detail"
        @update:model-value="emit('update:detail', $event)"
      />

      <q-input
        outlined
        class="col-12 q-mt-sm"
        label="Remarks"
        :model-value="remarks"
        @update:model-value="emit('update:remarks', $event)"
      />
    </div>
  </CardContainer>
</template>

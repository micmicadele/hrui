<script setup>
import { ref } from "vue";

const extractPeriodFromPopup = ref(null);
const extractPeriodToPopup = ref(null);

defineProps({
  branchOptions: {
    type: Array,
    default: () => [],
  },
  evaluationTypes: {
    type: Array,
    default: () => [],
  },
  extracting: {
    type: Boolean,
    default: false,
  },
  form: {
    type: Object,
    required: true,
  },
  formatPeriodCover: {
    type: Function,
    required: true,
  },
  modelValue: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits([
  "close-period-popup-after-month-select",
  "extract-excel",
  "extract-pdf",
  "filter-branches",
  "update-form",
  "update:modelValue",
]);
</script>

<template>
  <q-dialog
    :model-value="modelValue"
    persistent
    @update:model-value="(value) => emit('update:modelValue', value)"
  >
    <q-card style="min-width: 380px; max-width: 94vw">
      <q-card-section>
        <div class="text-h6">Generate Report</div>
      </q-card-section>

      <q-card-section class="q-gutter-md">
        <q-select
          :model-value="form.branch"
          outlined
          dense
          clearable
          use-input
          hide-selected
          fill-input
          input-debounce="0"
          :options="branchOptions"
          option-label="brloc"
          option-value="brloc"
          emit-value
          map-options
          label="Select Branch"
          @filter="(value, update, abort) => emit('filter-branches', value, update, abort)"
          @update:model-value="(value) => emit('update-form', 'branch', value)"
        />

        <q-select
          :model-value="form.evaluationType"
          outlined
          dense
          clearable
          :options="evaluationTypes"
          label="Evaluation Type"
          @update:model-value="
            (value) => emit('update-form', 'evaluationType', value)
          "
        />

        <q-input
          :model-value="formatPeriodCover(form.periodFrom)"
          outlined
          dense
          hide-bottom-space
          readonly
          label="Period From"
          :rules="[(val) => !!val || 'Period From is required']"
        >
          <template #append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                ref="extractPeriodFromPopup"
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date
                  :model-value="form.periodFrom"
                  mask="YYYY-MM"
                  default-view="Months"
                  years-in-month-view
                  emit-immediately
                  minimal
                  @update:model-value="
                    (value, reason) => {
                      emit('update-form', 'periodFrom', value);
                      emit(
                        'close-period-popup-after-month-select',
                        value,
                        reason,
                        extractPeriodFromPopup
                      );
                    }
                  "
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
          :model-value="formatPeriodCover(form.periodTo)"
          outlined
          dense
          hide-bottom-space
          readonly
          label="Period To"
          :rules="[(val) => !!val || 'Period To is required']"
        >
          <template #append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                ref="extractPeriodToPopup"
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date
                  :model-value="form.periodTo"
                  mask="YYYY-MM"
                  default-view="Months"
                  years-in-month-view
                  emit-immediately
                  minimal
                  @update:model-value="
                    (value, reason) => {
                      emit('update-form', 'periodTo', value);
                      emit(
                        'close-period-popup-after-month-select',
                        value,
                        reason,
                        extractPeriodToPopup
                      );
                    }
                  "
                >
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
      </q-card-section>

      <q-card-actions align="right">
        <q-btn v-close-popup flat label="Cancel" no-caps />
        <q-btn-dropdown
          color="primary"
          icon="download"
          label="Generate"
          no-caps
          :loading="extracting"
          menu-anchor="top right"
          menu-self="top left"
          :menu-offset="[6, 0]"
        >
          <q-list dense style="min-width: 150px">
            <q-item v-close-popup clickable @click="emit('extract-excel')">
              <q-item-section avatar>
                <q-icon name="table_view" color="primary" />
              </q-item-section>
              <q-item-section>Excel</q-item-section>
            </q-item>
            <q-item v-close-popup clickable @click="emit('extract-pdf')">
              <q-item-section avatar>
                <q-icon name="picture_as_pdf" color="negative" />
              </q-item-section>
              <q-item-section>PDF</q-item-section>
            </q-item>
          </q-list>
        </q-btn-dropdown>
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup>
defineProps({
  evaluatorOptions: {
    type: Array,
    default: () => [],
  },
  finalEvaluatorOptions: {
    type: Array,
    default: () => [],
  },
  form: {
    type: Object,
    required: true,
  },
  loadingDetails: {
    type: Boolean,
    default: false,
  },
  modelValue: {
    type: Boolean,
    default: false,
  },
  saving: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits([
  "filter-evaluators",
  "filter-final-evaluators",
  "save",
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
    <q-card style="width: 520px; max-width: 94vw">
      <q-card-section>
        <div class="text-h6">Edit Evaluators</div>
        <div class="text-caption text-grey-7">
          Update the assigned evaluators for this pending evaluation.
        </div>
      </q-card-section>

      <q-card-section v-if="loadingDetails">
        <div class="row items-center q-gutter-sm text-grey-7">
          <q-spinner size="20px" />
          <span>Loading evaluator details...</span>
        </div>
      </q-card-section>

      <q-card-section v-else class="q-gutter-md">
        <div class="reassign-summary">
          <div>
            <span>Employee</span>
            <strong>{{ form.employeeName || "-" }}</strong>
          </div>
          <div>
            <span>Evaluation</span>
            <strong>{{ form.evaluationType || "-" }}</strong>
          </div>
          <div>
            <span>Period</span>
            <strong>{{ form.evaluationPeriod || "-" }}</strong>
          </div>
          <div>
            <span>Current Evaluator</span>
            <strong>{{ form.currentEvaluator || "Not Assigned" }}</strong>
          </div>
        </div>

        <q-select
          :model-value="form.firstEvaluator"
          outlined
          dense
          clearable
          use-input
          hide-selected
          fill-input
          input-debounce="0"
          :options="evaluatorOptions"
          option-label="label"
          option-value="value"
          emit-value
          map-options
          label="First Evaluator"
          :disable="form.firstEvaluatorLocked"
          :hint="
            form.firstEvaluatorLocked
              ? 'This evaluator can no longer be changed because this or a later evaluation is already completed.'
              : ''
          "
          @filter="(value, update, abort) => emit('filter-evaluators', value, update, abort)"
          @update:model-value="(value) => emit('update-form', 'firstEvaluator', value)"
        />

        <q-select
          :model-value="form.secondEvaluator"
          outlined
          dense
          clearable
          use-input
          hide-selected
          fill-input
          input-debounce="0"
          :options="evaluatorOptions"
          option-label="label"
          option-value="value"
          emit-value
          map-options
          label="Second Evaluator"
          :disable="form.secondEvaluatorLocked"
          :hint="
            form.secondEvaluatorLocked
              ? 'This evaluator can no longer be changed because this or a later evaluation is already completed.'
              : ''
          "
          @filter="(value, update, abort) => emit('filter-evaluators', value, update, abort)"
          @update:model-value="
            (value) => emit('update-form', 'secondEvaluator', value)
          "
        />

        <q-select
          :model-value="form.finalEvaluator"
          outlined
          dense
          clearable
          use-input
          hide-selected
          fill-input
          input-debounce="0"
          :options="finalEvaluatorOptions"
          option-label="label"
          option-value="value"
          emit-value
          map-options
          label="Final Evaluator *"
          :disable="form.finalEvaluatorLocked"
          :hint="
            form.finalEvaluatorLocked ? 'Final evaluation is already completed.' : ''
          "
          @filter="
            (value, update, abort) =>
              emit('filter-final-evaluators', value, update, abort)
          "
          @update:model-value="(value) => emit('update-form', 'finalEvaluator', value)"
        />

        <q-input
          :model-value="form.reason"
          outlined
          dense
          autogrow
          type="textarea"
          label="Reason"
          @update:model-value="(value) => emit('update-form', 'reason', value)"
        />
      </q-card-section>

      <q-card-actions align="right">
        <q-btn
          v-close-popup
          flat
          label="Cancel"
          no-caps
          :disable="saving"
        />
        <q-btn
          color="primary"
          icon="save"
          label="Save"
          no-caps
          :disable="loadingDetails"
          :loading="saving"
          @click="emit('save')"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<style scoped>
.reassign-summary {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  display: grid;
  gap: 8px;
  padding: 10px 12px;
}

.reassign-summary div {
  display: grid;
  gap: 2px;
}

.reassign-summary span {
  color: #64748b;
  font-size: 0.78rem;
  font-weight: 700;
  text-transform: uppercase;
}

.reassign-summary strong {
  color: #111827;
  font-weight: 700;
}
</style>

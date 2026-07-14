<script setup>
defineProps({
  form: {
    type: Object,
    required: true,
  },
  modelValue: {
    type: Boolean,
    default: false,
  },
  submitting: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["submit", "update-form", "update:modelValue"]);
</script>

<template>
  <q-dialog
    :model-value="modelValue"
    persistent
    @update:model-value="(value) => emit('update:modelValue', value)"
  >
    <q-card style="width: 520px; max-width: 94vw">
      <q-card-section>
        <div class="text-h6">Delete Request</div>
        <div class="text-caption text-grey-7">
          This evaluation has already been finalized. To delete it, you must
          submit a deletion request for approval.
        </div>
      </q-card-section>

      <q-card-section class="q-gutter-md">
        <div class="delete-request-summary">
          <div>
            <span>Employee Name</span>
            <strong>{{ form.employeeName || "-" }}</strong>
          </div>
          <div>
            <span>Evaluation Type</span>
            <strong>{{ form.evaluationType || "-" }}</strong>
          </div>
          <div>
            <span>Evaluation Period</span>
            <strong>{{ form.evaluationPeriod || "-" }}</strong>
          </div>
          <div>
            <span>Request Date</span>
            <strong>{{ form.dateRequested || "-" }}</strong>
          </div>
        </div>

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
          :disable="submitting"
        />
        <q-btn
          color="primary"
          icon="send"
          label="Submit Request"
          no-caps
          :loading="submitting"
          @click="emit('submit')"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<style scoped>
.delete-request-summary {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  display: grid;
  gap: 8px;
  padding: 10px 12px;
}

.delete-request-summary div {
  display: grid;
  gap: 2px;
}

.delete-request-summary span {
  color: #64748b;
  font-size: 0.78rem;
  font-weight: 700;
  text-transform: uppercase;
}

.delete-request-summary strong {
  color: #111827;
  font-weight: 700;
}
</style>

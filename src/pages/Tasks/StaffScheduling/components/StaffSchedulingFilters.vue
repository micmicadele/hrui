<script setup>
import CardContainer from "src/components/CardContainer.vue";
import { computed } from "vue";

const emit = defineEmits([
  "filter",
  "generate",
  "update:branch",
  "update:employeeIds",
  "update:periodFrom",
  "update:periodTo",
  "update:payfreq",
]);

const emitFilter = (val, update, abort, type) => {
  emit("filter", { abort, type, update, val });
};

const props = defineProps({
  branches: Object,
  branch: String,
  employeeIds: Array,
  employeeOptions: Array,
  isLoading: Boolean,
  minDate: String,
  periodFrom: String,
  payfreq: String,
  periodTo: String,
  staffCount: Number,
  submitting: Boolean,
});

const branchModel = computed({
  get: () => props.branch ?? "",
  set: (value) => emit("update:branch", value),
});

const employeeIdsModel = computed({
  get: () => props.employeeIds ?? [],
  set: (value) => emit("update:employeeIds", value),
});

const periodFromModel = computed({
  get: () => props.periodFrom ?? "",
  set: (value) => emit("update:periodFrom", value),
});

const periodToModel = computed({
  get: () => props.periodTo ?? "",
  set: (value) => emit("update:periodTo", value),
});

const payfreqModel = computed({
  get: () => props.payfreq ?? "",
  set: (value) => emit("update:payfreq", value),
});
</script>

<template>
  <CardContainer>
    <p class="text-subtitle2">Schedule Details</p>

    <div class="row">
      <q-select
        outlined
        fill-input
        use-input
        hide-selected
        class="col-xs-12 col-md-3 q-pa-md"
        :options="branches.val"
        label="Select Branch"
        option-label="brloc"
        option-value="brloc"
        emit-value
        map-options
        v-model="branchModel"
        @filter="
          (val, update, abort) => emitFilter(val, update, abort, 'branch')
        "
      >
        <template v-if="branchModel" #append>
          <q-icon
            name="cancel"
            class="cursor-pointer"
            @click.stop.prevent="branchModel = null"
          />
        </template>
      </q-select>
      <q-select
        outlined
        class="col-xs-12 col-md-3 q-pa-md"
        :options="[
          { label: 'Monthly', value: 'Monthly' },
          { label: 'Semi-Monthly', value: 'Semi-Monthly' },
        ]"
        label="Select Pay Frequency"
        option-label="label"
        option-value="value"
        emit-value
        map-options
        v-model="payfreqModel"
      >
      </q-select>
      <q-input
        outlined
        readonly
        mask="date"
        class="col-xs-12 col-md-3 q-pa-md"
        label="Period From"
        v-model="periodFromModel"
      >
        <template #append>
          <q-icon name="event" class="cursor-pointer">
            <q-popup-proxy
              cover
              transition-show="scale"
              transition-hide="scale"
            >
              <q-date
                v-model="periodFromModel"
                :options="(date) => date >= minDate"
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
        readonly
        outlined
        mask="date"
        class="col-xs-12 col-md-3 q-pa-md"
        label="Period To"
        v-model="periodToModel"
      >
        <template #append>
          <q-icon name="event" class="cursor-pointer">
            <q-popup-proxy
              cover
              transition-show="scale"
              transition-hide="scale"
            >
              <q-date
                v-model="periodToModel"
                :options="(date) => date >= minDate"
              >
                <div class="row items-center justify-end">
                  <q-btn v-close-popup label="Close" color="primary" flat />
                </div>
              </q-date>
            </q-popup-proxy>
          </q-icon>
        </template>
      </q-input>
    </div>

    <div class="row">
      <q-select
        outlined
        multiple
        use-input
        fill-input
        emit-value
        map-options
        use-chips
        stack-label
        class="col-12 q-pa-md"
        label="Select Employees"
        option-label="wname"
        option-value="EmpID"
        :disable="employeeOptions.length === 0"
        :loading="isLoading"
        :options="employeeOptions"
        v-model="employeeIdsModel"
        @filter="(val, update, abort) => emitFilter(val, update, abort, 'ee')"
      >
        <template #no-option>
          <q-item>
            <q-item-section class="text-black">No results</q-item-section>
          </q-item>
        </template>
      </q-select>
    </div>

    <div class="q-mt-md" align="right">
      <q-btn
        color="primary"
        icon="downloading"
        :disable="branchModel == ''"
        :label="'Generate Schedule'"
        :loading="submitting"
        @click="emit('generate')"
      >
        <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
          {{
            branchModel == ""
              ? "Please indicate branch"
              : staffCount == 0
              ? "Generate Schedule"
              : "Re-generate Schedule"
          }}
        </q-tooltip>
      </q-btn>
    </div>
  </CardContainer>
</template>

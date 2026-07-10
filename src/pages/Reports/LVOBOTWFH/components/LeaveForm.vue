<script setup>
import { useQuasar } from "quasar";
import moment from "moment";
import { useLVOBOTWFHStore } from "src/stores/Reports/LVOBOT/lvobot-records-store";
import { ref, toRefs, watch } from "vue";

const props = defineProps({
  data: Object,
});

const { data } = toRefs(props);
const lvobotwfhStore = useLVOBOTWFHStore();
const message = ref("");
const $q = useQuasar();

const checkIfForDA = async () => {
  const formData = {
    EmpId: data.value.EmpId,
    type: data.value.type,
    ...data.value[data.value.type],
  };

  try {
    await lvobotwfhStore.checkIfForDA(formData);
    message.value = "";
  } catch (error) {
    message.value = `${error?.response?.data?.message || ""}`;
    $q.notify({
      type: "negative",
      message: `${error?.response?.data?.message || ""}`,
    });
  } finally {
    return;
  }
};

watch(
  () => [
    data.value[data.value.type].StartDate,
    data.value[data.value.type].EndDate,
    data.value[data.value.type].LeaveType,
  ],
  ([newValStart, newValEnd, newValType]) => {
    if (newValStart && newValEnd) {
      const start = moment(newValStart, "YYYY-MM-DD");
      const end = moment(newValEnd, "YYYY-MM-DD");
      const diff = end.diff(start, "days") + 1; // +1 to include the start date
      data.value[data.value.type].NoOfDays = diff;

      data.value[data.value.type].OrigSched =
        moment(newValStart).format("YYYY/MM/DD");

      if (newValType) {
        message.value = "";

        checkIfForDA();
      }
      return;
    }

    data.value[data.value.type].OrigSched = "";
    data.value[data.value.type].NoOfDays = "";
    return;
  },
  { immediate: true }
);
</script>

<template>
  <p class="text-subtitle2">Leave Application</p>

  <div class="row">
    <q-select
      outlined
      hide-selected
      fill-input
      use-input
      class="col-xs-12 col-md-3 q-pa-md"
      :options="[
        { type: 'Vacation Leave', val: 'VL' },
        { type: 'Sick Leave', val: 'SL' },
        { type: 'Emergency Leave', val: 'EL' },
        { type: 'Bereavement Leave', val: 'BL' },
        { type: 'Paternity Leave', val: 'PL' },
        { type: 'Maternity Leave', val: 'ML' },
        { type: 'Magna Carta Leave', val: 'MCL' },
      ]"
      label="Select Leave Type"
      v-model="data[data.type].LeaveType"
      option-label="type"
      option-value="val"
      emit-value
      map-options
    />
    <q-input
      outlined
      label="Start Date"
      class="col-xs-12 col-md-3 q-pa-md"
      v-model="data[data.type].StartDate"
      mask="date"
      :rules="['date']"
    >
      <template v-slot:prepend>
        <q-icon name="event" class="cursor-pointer">
          <q-popup-proxy cover transition-show="scale" transition-hide="scale">
            <q-date v-model="data[data.type].StartDate">
              <div class="row items-center justify-end">
                <q-btn v-close-popup label="Close" color="primary" flat />
              </div>
            </q-date>
          </q-popup-proxy>
        </q-icon>
      </template>
    </q-input>

    <q-input
      outlined
      label="End Date"
      class="col-xs-12 col-md-3 q-pa-md"
      v-model="data[data.type].EndDate"
      mask="date"
      :rules="['date']"
    >
      <template v-slot:prepend>
        <q-icon name="event" class="cursor-pointer">
          <q-popup-proxy cover transition-show="scale" transition-hide="scale">
            <q-date v-model="data[data.type].EndDate">
              <div class="row items-center justify-end">
                <q-btn v-close-popup label="Close" color="primary" flat />
              </div>
            </q-date>
          </q-popup-proxy>
        </q-icon>
      </template>
    </q-input>
    <q-input
      outlined
      label="No of Days"
      class="col-xs-12 col-md-3 q-pa-md"
      v-model.number="data[data.type].NoOfDays"
      min="0"
      type="number"
      step="0.5"
      @update:model-value="
        (val) => {
          if (val < 0) data[data.type].NoOfDays = 0;
        }
      "
    />
  </div>
  <div class="row">
    <q-input
      outlined
      label="Reason"
      class="col-12 q-pa-md"
      v-model="data[data.type].Reason"
    />
  </div>

  <p v-if="message != ''" class="q-pa-md text-subtitle1 text-red">
    {{ message }}
  </p>
</template>

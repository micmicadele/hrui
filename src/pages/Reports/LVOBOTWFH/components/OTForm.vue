<script setup>
import moment from "moment";
import { useQuasar } from "quasar";
import { useLVOBOTWFHStore } from "src/stores/Reports/LVOBOT/lvobot-records-store";
import { ref, toRefs, watch } from "vue";

const props = defineProps({
  data: Object,
});

const { data } = toRefs(props);
const lvobotwfhStore = useLVOBOTWFHStore();
const $q = useQuasar();
const message = ref("");

const dateLimiter = (date, type) => {
  const selectedData = data.value[data.value.type];

  const endDate = selectedData.end_date
    ? moment(selectedData.end_date).format("YYYY/MM/DD")
    : moment().format("YYYY/MM/DD");

  const startDate = selectedData.start_date
    ? moment(selectedData.start_date).format("YYYY/MM/DD")
    : moment().format("YYYY/MM/DD");

  if (type === "start") {
    return date <= endDate;
  }

  if (type === "end") {
    return date >= startDate;
  }
};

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
    data.value[data.value.type].StartTime,
    data.value[data.value.type].EndTime,
  ],
  ([newValStart, newValEnd]) => {
    if (newValStart) {
      message.value = "";

      data.value[data.value.type].trdate = data.value[data.value.type].OtDate =
        moment(newValStart).format("YYYY/MM/DD");

      if (newValStart && newValEnd) {
        checkIfForDA();
      }
      return;
    }

    data.value[data.value.type].trdate = "";

    return;
  },
  { immediate: true }
);
</script>

<template>
  <p class="text-subtitle2">Overtime Application</p>
  <div class="row">
    <q-input
      outlined
      label="Start Time"
      class="col-xs-12 col-md-4 q-pa-md"
      v-model="data[data.type].StartTime"
    >
      <template v-slot:prepend>
        <q-icon name="event" class="cursor-pointer">
          <q-popup-proxy cover transition-show="scale" transition-hide="scale">
            <q-card class="q-pa-md">
              <div class="row items-center justify-end q-pa-sm">
                <q-date
                  flat
                  v-model="data[data.type].StartTime"
                  :options="(date) => dateLimiter(date, 'start')"
                  mask="YYYY/MM/DD HH:mm"
                />
                <q-time
                  flat
                  v-model="data[data.type].StartTime"
                  now-btn
                  mask="YYYY/MM/DD HH:mm"
                />
              </div>

              <div class="row justify-end q-mt-md">
                <q-btn v-close-popup label="Close" color="primary" flat />
              </div>
            </q-card>
          </q-popup-proxy>
        </q-icon>
      </template>
    </q-input>

    <q-input
      outlined
      label="End Time"
      class="col-xs-12 col-md-4 q-pa-md"
      v-model="data[data.type].EndTime"
    >
      <template v-slot:prepend>
        <q-icon name="event" class="cursor-pointer">
          <q-popup-proxy cover transition-show="scale" transition-hide="scale">
            <q-card class="q-pa-md">
              <div class="row items-center justify-end q-pa-sm">
                <q-date
                  flat
                  v-model="data[data.type].EndTime"
                  :options="(date) => dateLimiter(date, 'start')"
                  mask="YYYY/MM/DD HH:mm"
                />
                <q-time
                  flat
                  now-btn
                  v-model="data[data.type].EndTime"
                  mask="YYYY/MM/DD HH:mm"
                />
              </div>
              <div class="row justify-end q-mt-md">
                <q-btn v-close-popup label="Close" color="primary" flat />
              </div>
            </q-card>
          </q-popup-proxy>
        </q-icon>
      </template>
    </q-input>

    <q-input
      outlined
      label="OT Effectivity Date (Optional)"
      class="col-xs-12 col-md-4 q-pa-md"
      v-model="data[data.type].trdate"
    >
      <template v-slot:prepend>
        <q-icon name="event" class="cursor-pointer">
          <q-popup-proxy cover transition-show="scale" transition-hide="scale">
            <q-date v-model="data.trdate">
              <div class="row items-center justify-end">
                <q-btn v-close-popup label="Close" color="primary" flat />
              </div>
            </q-date>
          </q-popup-proxy>
        </q-icon>
      </template>

      <template v-slot:append>
        <!-- Help Button -->
        <q-icon flat round color="primary" name="help" class="q-ml-sm">
          <q-tooltip
            style="border: 1px solid black"
            class="bg-white text-black q-pa-md font-italic text-subtitle2 q-mr-md"
          >
            The date from which the system will start checking rendered OT.
          </q-tooltip>
        </q-icon>
      </template>
    </q-input>
  </div>
  <div class="row">
    <q-input
      outlined
      label="Purpose"
      class="col-12 q-py-md q-px-md"
      v-model="data[data.type].Purpose"
    >
    </q-input>
  </div>
  <p v-if="message != ''" class="q-pa-md text-subtitle1 text-red">
    {{ message }}
  </p>
</template>

<script setup>
import moment from "moment";
import { useLVOBOTWFHStore } from "src/stores/Reports/LVOBOT/lvobot-records-store";
import { useQuasar } from "quasar";
import { onMounted, ref, toRefs, watch } from "vue";

const props = defineProps({
  data: Object,
});
const { data } = toRefs(props);
const lvobotwfhStore = useLVOBOTWFHStore();
const $q = useQuasar();
const message = ref("");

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
    if (newValStart && newValEnd) {
      message.value = "";
      checkIfForDA();

      data.value[data.value.type].wfhDate = newValStart;
      return;
    }

    data.value[data.value.type].wfhDate = "";
    return;
  },
  { immediate: true }
);

onMounted(() => {
  data.value[data.value.type].Projcode = `${data.value.EmpId}_${moment().format(
    "MMDDYYYYhhmmss"
  )} `;
});
</script>

<template>
  <p class="text-subtitle2">Work From Home Application</p>
  <div class="row">
    <q-input
      outlined
      label="Start Date"
      class="col-xs-12 col-md-4 q-pa-md"
      v-model="data[data.type].StartTime"
      mask="date"
      :rules="['date']"
    >
      <template v-slot:prepend>
        <q-icon name="event" class="cursor-pointer">
          <q-popup-proxy cover transition-show="scale" transition-hide="scale">
            <q-date v-model="data[data.type].StartTime">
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
      class="col-xs-12 col-md-4 q-pa-md"
      v-model="data[data.type].EndTime"
      mask="date"
      :rules="['date']"
    >
      <template v-slot:prepend>
        <q-icon name="event" class="cursor-pointer">
          <q-popup-proxy cover transition-show="scale" transition-hide="scale">
            <q-date v-model="data[data.type].EndTime">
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
      label="Project Code"
      class="col-xs-12 col-md-4 q-pa-md"
      readonly
      v-model="data[data.type].Projcode"
    >
    </q-input>
  </div>
  <div class="row">
    <q-input
      outlined
      type="textarea"
      label="Reason"
      class="col-12 q-pa-md"
      v-model="data[data.type].Reason"
    />
    <q-input
      outlined
      label="Project Name (Optional)"
      class="col-12 q-pa-md"
      v-model="data[data.type].Projname"
    />
  </div>

  <p v-if="message != ''" class="q-pa-md text-subtitle1 text-red">
    {{ message }}
  </p>
</template>

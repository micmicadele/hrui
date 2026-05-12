<script setup>
import { useQuasar } from "quasar";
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
  () => [data.value[data.value.type].Date2],
  ([newValStart]) => {
    if (newValStart) {
      message.value = "";
      checkIfForDA();
      return;
    }
  },
  { immediate: true }
);
</script>

<template>
  <p class="text-subtitle2">Change Rest Day</p>
  <div class="row">
    <q-input
      outlined
      label="Scheduled Rest Day"
      readonly
      class="col-xs-12 col-md-6 q-pa-md"
      v-model="data[data.type].Date1"
      mask="date"
      :rules="['date']"
    >
      <template v-slot:prepend>
        <q-icon name="event" class="cursor-pointer">
          <q-popup-proxy cover transition-show="scale" transition-hide="scale">
            <q-date v-model="data[data.type].Date1">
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
      label="New Rest Day"
      readonly
      class="col-xs-12 col-md-6 q-pa-md"
      v-model="data[data.type].Date2"
      mask="date"
      :rules="['date']"
    >
      <template v-slot:prepend>
        <q-icon name="event" class="cursor-pointer">
          <q-popup-proxy cover transition-show="scale" transition-hide="scale">
            <q-date v-model="data[data.type].Date2">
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
    <q-input
      outlined
      type="textarea"
      label="Reason"
      class="col-12 q-pa-md"
      v-model="data[data.type].Reason"
    />
  </div>
  <p v-if="message != ''" class="q-pa-md text-subtitle1 text-red">
    {{ message }}
  </p>
</template>

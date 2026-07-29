<script setup>
import moment from "moment";
import { useLVOBOTWFHStore } from "src/stores/Reports/LVOBOT/lvobot-records-store";
import { useQuasar } from "quasar";
import { ref, toRefs, watch } from "vue";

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
  () => [data.value[data.value.type].UtTime],
  ([newValStart]) => {
    if (newValStart) {
      message.value = "";

      data.value[data.value.type].UtDate =
        moment(newValStart).format("YYYY/MM/DD");

      if (newValStart) {
        checkIfForDA();
      }
      return;
    }

    data.value[data.value.type].UtDate = "";
    return;
  },
  { immediate: true }
);
</script>

<template>
  <p class="text-subtitle2">Undertime Application</p>
  <div class="row">
    <q-input
      outlined
      label="Date and Time of Undertime"
      class="col-12 q-pa-md"
      v-model="data[data.type].UtTime"
    >
      <template v-slot:prepend>
        <q-icon name="event" class="cursor-pointer">
          <q-popup-proxy cover transition-show="scale" transition-hide="scale">
            <q-card class="q-pa-md">
              <div class="row items-center justify-end q-pa-sm">
                <q-date
                  flat
                  v-model="data[data.type].UtTime"
                  mask="YYYY/MM/DD HH:mm"
                />
                <q-time
                  flat
                  now-btn
                  v-model="data[data.type].UtTime"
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
  </div>

  <div class="row">
    <q-input
      outlined
      label="Reason"
      class="col-12 q-py-md q-px-md"
      v-model="data[data.type].Reason"
    >
    </q-input>
  </div>

  <p v-if="message != ''" class="q-pa-md text-subtitle1 text-red">
    {{ message }}
  </p>
</template>

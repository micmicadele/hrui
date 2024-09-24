<script setup>
import { ref, toRefs } from "vue";
import { useScheduledLeaveStore } from "src/stores/Employee/ScheduledLeave/sched-leave-store";

const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);

const loading = ref(true);
const schedLeaveStore = useScheduledLeaveStore();

const reScheduleLeave = async () => {
  loading.value = true;

  const formData = { id: null };

  try {
    const response = await schedLeaveStore.reScheduleLeave(
      formData,
      formData.id
    );

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }

  loading.value = false;
};
</script>
<template>
  <q-dialog v-model="dialog.info_modal">
    <q-card style="width: 1100px; max-width: 80vw">
      <q-card-actions align="right" class="bg-white text-indigo-14">
        <q-btn
          flat
          label="OK"
          @click="() => (dialog.info_modal = !dialog.info_modal)"
          v-close-popup
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { reactive } from "vue";
import { toRefs } from "vue";
import { forPool } from "../constants/columns";
import { ref } from "vue";
import { onMounted } from "vue";
import { useMRFStore } from "src/stores/Tasks/MRF/mrf-store";
import { useQuasar } from "quasar";

const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);
const $q = useQuasar();
const mrfStore = useMRFStore();
const loading = ref(false);
const details = reactive({
  rows: [],
});

const fetchForPoolDetails = async () => {
  loading.value = true;

  const response = await mrfStore.getAllForPool();

  details.rows = response;

  loading.value = false;
};

const moveToDifferentMRF = async (props) => {
  $q.dialog({
    title: "Enter new MRF number",
    message: "Please provide mrf # below:",
    prompt: {
      model: "",
      type: "number",
      isValid: (val) => val.length > 0 || "MRF # cannot be empty", // Optional validation
      label: "MRF #",
    },
    cancel: true,
    persistent: true, // Prevents closing on click outside
  })
    .onOk(async (data) => {
      const formData = {
        mrfID: data,
        applicantID: props.applicantID,
      };

      try {
        const response = await mrfStore.moveToDiffMRF(formData);

        fetchForPoolDetails();
        $q.notify({
          type: "positive",
          message:
            response?.data?.message || "Moved to different MRF successfully.",
        });
      } catch (error) {
        $q.notify({
          type: "negative",
          message: `${
            error?.data?.message ||
            "Failed to move to different MRF. Please try again."
          }`,
        });
      }
    })
    .onCancel(() => {
      console.log("Dialog canceled");
    })
    .onDismiss(() => {
      console.log("Dialog dismissed");
    });
};

onMounted(() => {
  if (dialog.value.show) {
    fetchForPoolDetails();
  }
});
</script>
<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show" full-width persistent>
    <q-card>
      <q-card-section class="row items-center">
        <q-avatar :icon="dialog.icon" color="primary" text-color="white" />
        <span class="q-ml-sm">{{ dialog.title }}</span>
      </q-card-section>

      <q-card-section class="q-pt-none">
        <q-table
          dense
          :rows="details.rows"
          :columns="forPool"
          row-key="applicantID"
          :loading="loading"
          class="q-pa-sm"
        >
          <template v-slot:body-cell-action="props">
            <q-td>
              <q-btn
                dense
                round
                flat
                icon="arrow_forward"
                align="center"
                @click="moveToDifferentMRF(props.row)"
              >
                <q-tooltip
                  content-class="bg-grey-9 text-white"
                  :offset="[5, 5]"
                >
                  Move to different MRF
                </q-tooltip>
              </q-btn>
            </q-td>
          </template>
        </q-table>
      </q-card-section>

      <q-card-actions align="right">
        <q-btn
          dense
          flat
          label="Close"
          color="red"
          v-close-popup
          @click="() => (dialog.show = !dialog.show)"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

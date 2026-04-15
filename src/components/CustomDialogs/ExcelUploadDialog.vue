<script setup>
import { useUtilityStore } from "src/stores/Utilities/utility-store";
import { reactive, toRefs, watch } from "vue";
import LoadingComponent from "../LoadingComponent.vue";
import { SessionStorage, useQuasar } from "quasar";

const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);
const emp_id = SessionStorage.getItem("auth-store");
const $q = useQuasar();
const data = reactive({
  rows: [],
  loading: false,
});

const utilitiesStore = useUtilityStore();

const extractFile = async () => {
  data.loading = true;

  const formData = new FormData();

  formData.append("file", dialog.value.data.file);
  formData.append("type", dialog.value.type);
  formData.append("action", dialog.value?.callType);
  formData.append("UserID", emp_id);

  if (
    typeof dialog.value.data.file == "undefined" ||
    dialog.value.data.file == null
  ) {
    data.loading = false;
    return;
  }

  try {
    const response = await utilitiesStore.extractExcelFile(
      formData,
      dialog.value.type
    );

    console.log(response);
    console.log(formData);

    if (dialog.value?.callType == "save") {
      $q.notify({
        type: "positive",
        message: "The data has been successfully uploaded.",
      });

      dialog.value.callType = "preview";
    }

    data.rows = response.data;
  } catch (error) {
    console.error("Error extracting file:", error);
    $q.notify({
      type: "negative",
      message: `${error?.response?.data?.message || "An Error Occured"}`,
    });
  }
  data.loading = false;
  return;
};

const closePopup = () => {
  dialog.value.data.file = null;
  dialog.value.show = !dialog.value.show;
  data.rows = [];
};

watch(
  () => dialog.value.data.file,
  async (newVal, oldVal) => {
    if (newVal) {
      extractFile();
    }
  }
);
</script>
<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show" persistent>
    <q-card style="width: 1100px; max-width: 80vw">
      <div class="row">
        <q-card-section>
          <div class="col-12 items-center">
            <q-avatar :icon="dialog.icon" text-color="black" />
            <span class="q-ml-sm">{{ dialog.title }}</span>
          </div>
          <p class="q-ml-sm">
            * Please note that only Excel files are accepted.
          </p>
          <!-- Additional rows -->
          <div class="col-12 q-ml-sm" align="left">
            <span
              >To be able to upload the {{ dialog.type }} you must follow the ff
              header format:
            </span>
            <ul>
              <li v-for="item in dialog.header" :key="item">{{ item }}</li>
            </ul>
          </div>
        </q-card-section>

        <div class="col-12 text-center q-px-lg">
          <q-file
            class="q-pa-xs"
            outlined
            label="Upload Excel File (Required)"
            v-model="dialog.data.file"
          >
            <template v-slot:prepend>
              <q-icon name="attach_file" />
            </template>

            <template v-slot:append>
              <q-btn
                v-if="dialog.data.file"
                icon="close"
                flat
                dense
                @click="
                  () => {
                    dialog.data.file = null;
                    data.rows = [];
                  }
                "
              />
            </template>
          </q-file>
        </div>
        <q-table
          flat
          v-if="data.rows.length > 0"
          dense
          title="Preview of Uploaded Data"
          class="col-12 q-pa-lg q-mt-sm"
          :rows="data.rows"
          row-key="no"
        />
        <div class="col-12 q-px-lg">
          <q-card-actions align="right">
            <q-btn
              dense
              flat
              label="Cancel"
              color="red"
              v-close-popup
              @click="closePopup"
            />
            <q-btn
              :disable="
                dialog.data.file != null || data.rows.length > 0 ? false : true
              "
              dense
              flat
              :label="dialog.label"
              color="primary"
              @click="
                () => {
                  dialog.callType = 'save';
                  dialog.action();
                }
              "
              ><q-tooltip v-if="dialog.data.file == null"
                >No File Uploaded yet.</q-tooltip
              ></q-btn
            >
          </q-card-actions>
        </div>
      </div>
    </q-card>
    <LoadingComponent :isSubmitting="data.loading" />
  </q-dialog>
</template>

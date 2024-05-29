<script setup>
import { SessionStorage, useQuasar } from "quasar";
import CardContainer from "../CardContainer.vue";
import { reactive, toRefs } from "vue";
import { useCFDStore } from "src/stores/Tasks/CFD/cfd-store";

const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);
const $q = useQuasar();
const cfdStore = useCFDStore();
const EmpID = SessionStorage.getItem("auth-store");

const params = reactive({
  type: "",
  year: new Date().getFullYear(),
  data_range: "",
});

const extractData = async () => {
  if (params.type == "") {
    $q.notify({
      type: "negative",
      message: `Please indicate type.`,
    });

    return;
  }

  const formData = {
    ...params,
    UserID: EmpID,
  };

  try {
    const response = await cfdStore.printExtractedData(formData);

    const { responseURL } = response?.request;

    if (responseURL) {
      $q.notify({
        type: "positive",
        message: `Data has been extracted, please wait...`,
      });
      window.open(responseURL, params.type, "status=1,toolbar=1,menubar=1");
    }
  } catch (e) {
    $q.notify({
      type: "negative",
      message: `${e.response.data.message}`,
    });
  }
};

const groupOptions = [
  {
    label: "All",
    value: "4",
  },
  {
    label: "Pending",
    value: "0",
  },
  {
    label: "Approved",
    value: "1",
  },
  {
    label: "Disapproved",
    value: "2",
  },
  {
    label: "Cancelled",
    value: "3",
  },
];
</script>
<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show" persistent>
    <CardContainer>
      <div class="row">
        <q-card-section class="row items-center">
          <q-avatar :icon="dialog.icon" text-color="black" />
          <span class="q-ml-sm">{{ dialog.title }}</span>
        </q-card-section>
        <div class="col-12 text-center q-px-md">
          <q-option-group
            v-model="params.type"
            :options="groupOptions"
            color="primary"
            inline
          />
        </div>
        <div class="col-12 text-center">
          <!-- Year -->
          <q-select
            outlined
            class="col-12 col-md-6 q-py-md q-px-md"
            :options="[
              {
                label: +params.year - 1,
                value: +params.year - 1,
              },
              { label: +params.year, value: +params.year },
              {
                label: +params.year + 1,
                value: +params.year + 1,
              },
            ]"
            label="Year"
            v-model="params.year"
            option-label="label"
            option-value="value"
            emit-value
            map-options
          />
        </div>
        <div class="col-12">
          <q-card-actions align="right">
            <q-btn
              dense
              flat
              label="No"
              color="red"
              v-close-popup
              @click="() => (dialog.show = !dialog.show)"
            />
            <q-btn
              dense
              flat
              label="Generate"
              color="primary"
              @click="extractData"
            />
          </q-card-actions>
        </div>
      </div>
    </CardContainer>
  </q-dialog>
</template>

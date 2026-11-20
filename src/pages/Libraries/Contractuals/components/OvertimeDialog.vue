<script setup>
import { useQuasar } from "quasar";
import { toRefs, ref, reactive } from "vue";
import { ot_dialog_cols } from "../constants/column.js";
import LoadingComponent from "src/components/LoadingComponent.vue";
import ContractualSelector from "src/components/Selectors/ContractualSelector.vue";
import { useContractualsStore } from "src/stores/Libraries/Contractuals/contractuals-store.js";

const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);
const $q = useQuasar();
const loading = ref(false);
const contractualStore = useContractualsStore();
const formData = reactive({
  date: "",
});

const manipulateEntry = (date, type) => {
  if (!date) {
    return;
  }

  const index = dialog.value.formData.dates.findIndex(
    (item) => item.date == date
  );

  if (type === "remove") {
    if (index !== -1) {
      dialog.value.formData.dates.splice(index, 1);
    }

    formData.date = "";
    return;
  }

  if (index !== -1) {
    formData.date = "";
    return;
  }

  dialog.value.formData.dates.push({
    date: date,
  });

  formData.date = "";
};

const fileOvertime = async () => {
  loading.value = true;
  const formData = {
    Employee: dialog.value.formData.Employee,
    dates: dialog.value.formData.dates,
  };

  try {
    const response = await contractualStore.fileOvertime(formData);

    $q.notify({
      type: "positive",
      message: "Selected dates has been tagged as overtime!",
    });
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${
        error?.response?.data?.message ??
        "Something went wrong, please try again!"
      }`,
    });
  }

  loading.value = false;
  dialog.value.formData.dates = [];
};

const confirmAction = (type) => {
  $q.dialog({
    dark: false,
    title: "Confirm",
    message: `Would you like to proceed?`,
    cancel: true,
    persistent: true,
  })
    .onOk(() => {
      switch (type) {
        case "add":
          fileOvertime();
          break;
        case "close":
          dialog.value.show = false;
          dialog.value.formData.Employee = "";
          dialog.value.formData.dates = [];
      }
    })
    .onCancel(() => {})
    .onDismiss(() => {
      //no action
    });
};
</script>

<template>
  <q-dialog v-model="dialog.show" persistent>
    <q-card style="width: 1100px; max-width: 80vw">
      <q-card-section class="row items-center">
        <q-avatar :icon="'print'" color="primary" text-color="white" />
        <span class="q-ml-sm">Filing of Overtime</span>
      </q-card-section>
      <q-card-section>
        <p>Details</p>
        <div class="q-ma-sm row w-full">
          <ContractualSelector
            readonly
            :data="dialog.formData"
            :css="'col-xs-12 col-md-6'"
            :customLabel="'Employee'"
          />
          <q-input
            outlined
            v-model="formData.date"
            label="Overtime Date"
            readonly
            class="q-pa-md col-xs-12 col-md-6"
          >
            <template v-slot:prepend>
              <q-icon name="event" class="cursor-pointer">
                <q-popup-proxy
                  cover
                  transition-show="scale"
                  transition-hide="scale"
                >
                  <q-date v-model="formData.date" mask="YYYY-MM-DD">
                    <div class="row items-center justify-end">
                      <q-btn v-close-popup label="Close" color="primary" flat />
                    </div>
                  </q-date>
                </q-popup-proxy>
              </q-icon>
            </template>

            <template v-slot:append>
              <q-btn
                label="Add"
                icon="add"
                color="primary"
                @click="manipulateEntry(formData.date, 'add')"
              />
            </template>
          </q-input>
        </div>

        <div class="q-ma-sm row w-full">
          <q-table
            class="col-md-12 col-xs-12 q-mt-sm q-mb-md"
            :rows="dialog.formData.dates"
            :columns="ot_dialog_cols"
          >
            <template v-slot:body-cell-action="props">
              <q-td>
                <q-btn
                  dense
                  flat
                  icon="remove"
                  color="primary"
                  @click="manipulateEntry(props.row.date, 'remove')"
                />
              </q-td>
            </template>
          </q-table>
        </div>
      </q-card-section>
      <q-card-actions align="right" class="q-pa-md">
        <q-card-actions align="right" class="q-pa-md">
          <q-btn
            icon="close"
            label="Close"
            color="red"
            @click="confirmAction('close')"
          />

          <q-btn
            label="Save"
            icon="add"
            color="primary"
            @click="confirmAction('add')"
          />
        </q-card-actions>
      </q-card-actions>
    </q-card>
  </q-dialog>

  <LoadingComponent :isSubmitting="loading" />
</template>

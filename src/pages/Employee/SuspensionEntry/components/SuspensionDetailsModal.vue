<script setup>
import { ref, toRefs } from "vue";
import { returnLogo } from "src/hooks/companyLogos";
import { suspension_details_columns } from "../constants/columns";
import { useQuasar } from "quasar";
import LoadingComponent from "src/components/LoadingComponent.vue";

const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);
const $q = useQuasar();
const loading = ref(false);

// const removeSuspension = async () => {
//   loading.value = true;

//   loading.value = false;
//   return;
// };

// const confirmAction = (row) => {
//   $q.dialog({
//     dark: false,
//     title: "Confirm",
//     message: "Would you like to proceed?",
//     cancel: true,
//     persistent: true,
//   })
//     .onOk(() => {
//       removeSuspension();
//     })
//     .onCancel(() => {
//       dialog.value.show = true;
//     })
//     .onDismiss(() => {
//       //no action
//       return;
//     });
// };
</script>
<template>
  <!-- Dialog -->
  <q-dialog v-model="dialog.show">
    <q-card style="width: 700px; max-width: 80vw">
      <q-card-section class="row items-center q-pb-none">
        <div class="text-h6">Suspension Details</div>
        <q-space />
        <q-btn icon="close" flat round dense v-close-popup />
      </q-card-section>

      <q-card-section class="q-pt-none">
        <div class="row col-12 q-px-md" style="word-wrap: break-word">
          <div class="q-px-md col-12">
            <div class="row justify-center">
              <div class="col-12" style="height: 100px; max-width: 330px">
                <q-img
                  :src="returnLogo(dialog.data['details'].Company)"
                  style="height: 100px; max-width: 330px"
                  fit="scale-down"
                />
              </div>
            </div>
          </div>
        </div>
        <div class="row col-12">
          <div class="col-6 q-pa-sm">
            <div style="text-align: left; text-justify: inter-word">
              <div
                class="row q-px-sm sub-header text-weight-bold"
                style="font-size: small"
              >
                Name of Employee: {{ dialog.data["details"].Employee?.trim() }}
              </div>
              <div
                class="row col-12 q-px-sm sub-header text-weight-bold"
                style="font-size: small"
              >
                Reason: {{ dialog.data["details"].Reason?.trim() }}
                <!-- File Date:
                  {{ makeDateReadable(dialog.data["details"].DateFiled) }} -->
              </div>
            </div>
          </div>
          <div class="col-6 q-pa-sm">
            <div
              v-if="dialog.data['details'].FinalStatus == 0"
              class="row q-px-sm sub-header text-weight-bold"
              style="font-size: small"
            >
              Pending Approver: {{ dialog.data["details"].Approver?.trim() }}
            </div>

            <div
              v-if="dialog.data['details'].FinalStatus == 3"
              class="row q-px-sm sub-header text-weight-bold"
              style="font-size: small"
            >
              <q-chip color="red" size="12px" text-color="white">
                Disapproved
              </q-chip>
            </div>

            <div
              v-if="dialog.data['details'].FinalStatus == 1"
              class="row q-px-sm sub-header text-weight-bold"
              style="font-size: small"
            >
              <q-chip color="green" size="12px" text-color="white">
                Approved
              </q-chip>
            </div>
          </div>
          <div class="col-12 q-pa-sm">
            <div
              class="row q-mt-md q-px-sm sub-header text-weight-bold"
              style="font-size: small"
            ></div>
          </div>

          <q-table
            class="col-12 q-mt-md q-pt-sm"
            title="Applied Suspension Dates"
            dense
            :rows="dialog.data.details_rows"
            :columns="suspension_details_columns"
            row-key="no"
            :rows-per-page-options="[0]"
            no-data-label="No suspension dates set."
          >
            <!-- <template v-slot:body-cell-action="props">
              <q-td>
                <q-btn
                  :disable="+props.row.FinalStatus == 3"
                  dense
                  round
                  flat
                  icon="delete"
                  align="center"
                  @click="() => console.log(props.row.FinalStatus)"
                >
                  <q-tooltip
                    content-class="bg-grey-9 text-white"
                    :offset="[5, 5]"
                  >
                    {{
                      +props.row.FinalStatus == 3
                        ? "You can`t cancel disapproved requests!"
                        : "Remove Suspension"
                    }}
                  </q-tooltip>
                </q-btn>
              </q-td>
            </template> -->
          </q-table>
        </div>
      </q-card-section>
    </q-card>
  </q-dialog>

  <LoadingComponent :isSubmitting="loading" />
</template>

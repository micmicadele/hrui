<script setup>
import { toRefs } from "vue";
import { makeDateReadableBasic } from "src/hooks/dateTimeFormatter";

const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);

const columns = [
  {
    name: "LeaveType",
    required: true,
    label: "Type",
    align: "left",
    field: "LeaveType",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "StartDate",
    required: true,
    label: "From",
    align: "left",
    field: "StartDate",
    format: (val) => `${val ? makeDateReadableBasic(val) : "No Date Defined"}`,
    sortable: true,
  },
  {
    name: "EndDate",
    required: true,
    label: "To",
    align: "left",
    field: "EndDate",
    format: (val) => `${val ? makeDateReadableBasic(val) : "No Date Defined"}`,
    sortable: true,
  },
  {
    name: "NoOfDays",
    required: true,
    label: "Days",
    align: "center",
    field: "NoOfDays",
    format: (val) => `${val ?? 0.0}`,
    sortable: true,
  },
  {
    name: "Status",
    required: true,
    label: "Status",
    align: "center",
    field: "Status",
    format: (val) => `${val ?? "No Status Defined"}`,
    sortable: true,
  },
];
</script>
<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show" persistent>
    <q-card style="width: 1100px; max-width: 80vw">
      <q-card-section class="items-center">
        <div class="row q-pa-md">
          <q-table
            class="col-12"
            :rows="dialog.data"
            :columns="columns"
            row-key="no"
            :rows-per-page-options="[10, 20]"
            no-data-label="No Records Available."
          >
            <template v-slot:top>
              <q-avatar :icon="'info'" color="primary" text-color="white" />
              <span class="q-pa-md">
                Filed leave for the month of {{ dialog.type }}
              </span>
            </template>

            <template v-slot:body-cell-Status="props">
              <q-td :props="props">
                <q-chip
                  :color="
                    props.row.Status == 'Approved'
                      ? 'green'
                      : props.row.Status == 'Pending'
                      ? 'amber'
                      : 'red'
                  "
                  size="12px"
                  text-color="white"
                >
                  {{ props.row.Status }}
                </q-chip>
              </q-td>
            </template>
          </q-table>
        </div>
      </q-card-section>

      <q-card-actions align="right">
        <q-btn
          dense
          flat
          label="Close"
          color="black"
          v-close-popup
          @click="() => (dialog.show = !dialog.show)"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

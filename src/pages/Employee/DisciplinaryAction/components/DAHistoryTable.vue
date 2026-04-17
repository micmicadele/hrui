<script setup>
import TableActionButtons from "src/components/tables/TableActionButtons.vue";
import TableTruncatedCell from "src/components/tables/TableTruncatedCell.vue";
import ChipStatus from "./ChipStatus.vue";

defineProps({
  columns: Array,
  dense: Boolean,
  loading: Boolean,
  rows: Array,
});

const emit = defineEmits(["cancel", "edit", "print"]);

const getRowActions = () => [
  { key: "edit", icon: "edit", tooltip: "Edit" },
  { key: "cancel", icon: "cancel", tooltip: "Cancel" },
  { key: "print", icon: "print", tooltip: "Print" },
];

const handleAction = (action, row) => {
  emit(action, row.UniqueId);
};
</script>

<template>
  <q-table
    :dense="dense"
    :rows="rows"
    :columns="columns"
    row-key="UniqueId"
    :loading="loading"
    :rows-per-page-options="[5, 10, 15, 20]"
    no-data-label="No Records Available."
  >
    <template #body-cell-description="props">
      <TableTruncatedCell
        :cell-props="props"
        :text="props.row.description"
        :max-length="60"
        fallback="No Indicated Description"
      />
    </template>

    <template #body-cell-suspensionDates="props">
      <TableTruncatedCell
        :cell-props="props"
        :text="props.row.suspensionDates"
        :max-length="35"
        fallback="No Suspension Dates"
      />
    </template>

    <template #body-cell-cancel="props">
      <q-td :props="props">
        <ChipStatus :status="+props.row.cancel" />
      </q-td>
    </template>

    <template #body-cell-action="props">
      <q-td>
        <TableActionButtons
          :actions="getRowActions(props.row)"
          @action="handleAction($event, props.row)"
        />
      </q-td>
    </template>
  </q-table>
</template>

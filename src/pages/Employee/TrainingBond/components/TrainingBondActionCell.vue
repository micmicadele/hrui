<script setup>
import TableActionButtons from "src/components/tables/TableActionButtons.vue";

const props = defineProps({
  row: {
    type: Object,
    required: true,
  },
  isHr: {
    type: [Number, String],
    default: 0,
  },
});

const emit = defineEmits(["edit", "print-contract", "print-notice", "remove"]);

const getRowActions = () => [
  { key: "edit", icon: "edit", tooltip: "Edit" },
  { key: "remove", icon: "delete", tooltip: "Delete" },
];

const handleAction = (action) => {
  emit(action, props.row.uid);
};
</script>

<template>
  <q-td v-if="isHr == 1">
    <q-btn-dropdown class="q-ml-lg" outline color="black" icon="print">
      <q-list>
        <q-item clickable v-close-popup @click="$emit('print-contract', row.uid)">
          <q-item-section avatar>
            <q-avatar icon="print" color="black" text-color="white" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Print Contract</q-item-label>
          </q-item-section>
        </q-item>
      </q-list>

      <q-list>
        <q-item clickable v-close-popup @click="$emit('print-notice', row.uid)">
          <q-item-section avatar>
            <q-avatar icon="print" color="black" text-color="white" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Print Notice</q-item-label>
          </q-item-section>
        </q-item>
      </q-list>
    </q-btn-dropdown>

    <TableActionButtons
      :actions="getRowActions()"
      @action="handleAction"
    />
  </q-td>
</template>

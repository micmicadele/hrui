<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar } from "quasar";
import { ref } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";

const rows = ref([
  {
    type: "SSS",
  },
  { type: "MPF" },
]);
const $q = useQuasar();
const link = redirect();
</script>
<template>
  <PageWrapper>
    <PageTitle />
    <q-table
      :dense="$q.screen.lt.md"
      :rows="rows"
      :columns="columns"
      row-key="id"
      :rows-per-page-options="[10, 20]"
      no-data-label="No Records Available."
    >
      <template v-slot:body-cell-action="props">
        <q-td>
          <q-btn
            dense
            round
            flat
            icon="edit"
            align="center"
            @click="link.edit_page(props.row.type)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Edit
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
  </PageWrapper>
</template>

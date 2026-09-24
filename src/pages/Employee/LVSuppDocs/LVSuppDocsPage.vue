<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar, SessionStorage } from "quasar";
import { onMounted, ref, reactive } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import { useSupportingDocsStore } from "src/stores/Employee/LeaveSupportingDocs/supporting-docs-store.js";
import { truncateData } from "src/hooks/dataManipulation";
import ImageDialog from "./components/ImageDialog.vue";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const supportingDocsStore = useSupportingDocsStore();
const link = redirect();
const emp_id = SessionStorage.getItem("auth-store");
const is_hr = SessionStorage.getItem("is_hr");

const getDetails = async () => {
  loading.value = true;
  const response = await supportingDocsStore.fetchDashboard(emp_id, is_hr);
  rows.value = response?.data ?? [];
  loading.value = false;
  return;
};

const dialog = reactive({
  attachment: "",
  DocName: "",
  show: false,
});

onMounted(async () => {
  await getDetails();
});
</script>
<template>
  <PageWrapper>
    <PageTitle />
    <q-table
      :dense="$q.screen.lt.md"
      :rows="rows"
      :columns="columns"
      row-key="uid"
      :filter="filter"
      :loading="loading"
      :rows-per-page-options="[10, 20]"
      no-data-label="No Records Available."
    >
      <template v-slot:top>
        <q-btn
          class="q-pr-md"
          dense
          flat
          icon="add"
          label="New"
          color="primary"
          @click="link.add_page()"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            Add Documents
          </q-tooltip>
        </q-btn>

        <q-space />

        <q-input
          class="q-pl-md"
          outlined
          dense
          debounce="300"
          v-model="filter"
          placeholder="Search"
        >
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>
      </template>

      <template v-slot:body-cell-Remarks="props">
        <q-td>
          {{
            props.row.Remarks
              ? truncateData(props.row.Remarks, 24)
              : "No Remarks"
          }}
          <q-tooltip
            v-if="props.row.Remarks"
            content-class="bg-grey-9 text-white"
            :offset="[5, 5]"
          >
            {{ props.row.Remarks }}
          </q-tooltip>
        </q-td>
      </template>

      <template v-slot:body-cell-action="props">
        <q-td>
          <q-btn
            :disable="!props.row.documentAttached"
            dense
            round
            flat
            icon="visibility"
            align="center"
            @click="
              () => {
                dialog.attachment = props.row.documentAttached;
                dialog.DocName = props.row.DocName;
                dialog.show = true;
              }
            "
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              {{
                !props.row.documentAttached
                  ? "No attachment found"
                  : "View Attachment"
              }}
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
  </PageWrapper>

  <ImageDialog :dialog="dialog" />
</template>

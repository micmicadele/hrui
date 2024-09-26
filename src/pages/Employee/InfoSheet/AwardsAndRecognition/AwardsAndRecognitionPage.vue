<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { redirect } from "../constants/route-names";
import { SessionStorage, useQuasar } from "quasar";
import { onMounted, reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { useAwardsAndRecogStore } from "src/stores/Employee/AwardsAndRecognition/awards-and-recog-store";
import { awards_columns } from "../constants/columns";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";

const $q = useQuasar();
const router = useRouter();
const link = redirect();

const rows = ref([]);
const loading = ref(true);
const filter = ref("");
const row_id = ref(null);

const emp_id = SessionStorage.getItem("auth-store");
const is_hr = SessionStorage.getItem("is_hr");

const awardsAndRecogStore = useAwardsAndRecogStore();

const Employee = router.currentRoute.value.params.empid;

const getDetails = async () => {
  return await awardsAndRecogStore.getAwardsAndRecognition(Employee);
};

const removeRow = async () => {
  loading.value = true;
  if (row_id.value == null) {
    $q.notify({
      type: "negative",
      message: `Invalid record number, please try again!`,
    });
    return;
  }

  try {
    const response = await awardsAndRecogStore.deleteAwardsAndRecognition(
      row_id.value,
      emp_id
    );

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    rows.value = await getDetails();
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }

  loading.value = false;
};

const dialog = reactive({
  show: false,
  action: removeRow,
  icon: "delete",
  title: "Are you sure you want to delete this record?",
  label: "Remove",
});

const clickAction = (uid) => {
  dialog.show = true;
  row_id.value = uid;
};

onMounted(async () => {
  rows.value = await getDetails();

  loading.value = false;
});
</script>

<template>
  <PageWrapper>
    <div class="flex">
      <q-btn
        dense
        flat
        round
        color="primary"
        icon="arrow_back"
        class="q-pa-sm q-mr-sm self-center"
        @click="link.dashboard_page"
      />
      <PageTitle />
    </div>
    <q-table
      :dense="$q.screen.lt.md"
      :rows="rows"
      :columns="awards_columns"
      row-key="uid"
      :filter="filter"
      :loading="loading"
      :rows-per-page-options="[10, 20]"
      no-data-label="No Records Available."
    >
      <template v-slot:top>
        <q-btn
          v-if="is_hr == 1"
          dense
          flat
          icon="add"
          label="New"
          color="primary"
          @click="link.awards_add_page(Employee)"
        />
        <q-space />
        <q-input
          borderless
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

      <template v-slot:body-cell-action="props">
        <q-td>
          <q-btn
            :disable="is_hr != 1"
            dense
            round
            flat
            icon="delete"
            align="center"
            @click="clickAction(props.row.uid)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Delete Entry
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>

    <FormDialog :dialog="dialog" />
  </PageWrapper>
</template>

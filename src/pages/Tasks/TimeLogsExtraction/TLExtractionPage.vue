<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import CardContainer from "src/components/CardContainer.vue";
import { useTLExtractStore } from "src/stores/Tasks/TimeLogsExtraction/time-log-extraction-store";
import { computed, onMounted, reactive, ref, watch } from "vue";
import { useUtilityStore } from "src/stores/Utilities/utility-store";
import { useQuasar } from "quasar";
import { columns } from "./constants/columns";
import LoadingComponent from "src/components/LoadingComponent.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import moment from "moment";

const rows = ref([]);
const utilityStore = useUtilityStore();
const tlExtractStore = useTLExtractStore();
const $q = useQuasar();
const dateFrom = ref("");
const dateTo = ref("");
const branch = ref([]);
const filtredBranch = ref([]);
const selectedBranch = ref(null);
const extracting = ref(false);
const hasData = ref(false);
const search = ref("");
const loading = ref(false);
const dialog = reactive({
  show: false,
  action: null,
  icon: "unarchive",
  label: "Extract",
});
const fetchBranches = async () => {
  const response = await utilityStore.getAllBranches("all");
  branch.value = response;
  filtredBranch.value = response;
};
const filteredRows = computed(() => {
  if (!search.value) return rows.value;
  return rows.value.filter((row) =>
    row.UserID?.toString().includes(search.value.trim())
  );
});

const showDialog = () => {
  if (!validateInputs()) return;
  dialog.action = Extract;
  dialog.show = true;
  dialog.title = `Are you sure you want to Extract the logs for this date?`;
};
watch(dateFrom, (newVal) => {
  if (!newVal) return;

  const fromDate = new Date(newVal);
  // Get last day of the month
  const lastDay = new Date(fromDate.getFullYear(), fromDate.getMonth() + 1, 0);

  // Format to YYYY-MM-DD
  const yyyy = lastDay.getFullYear();
  const mm = String(lastDay.getMonth() + 1).padStart(2, "0");
  const dd = String(lastDay.getDate()).padStart(2, "0");

  dateTo.value = newVal;
});
const filterBranch = (val, update) => {
  if (val === "") {
    update(() => {
      filtredBranch.value = branch.value;
      return branch.value;
    });
    return;
  }
  update(() => {
    const filtered = branch.value.filter((b) =>
      b.brloc.toLowerCase().includes(val.toLowerCase())
    );
    filtredBranch.value = filtered;
    return filtered;
  });
};
const validateInputs = () => {
  if (selectedBranch.value == null) {
    $q.notify({ type: "negative", message: "Please select a branch!" });
    return false;
  }

  if (dateFrom.value === "") {
    $q.notify({ type: "negative", message: "Please select Date From!" });
    return false;
  }

  if (dateTo.value === "") {
    $q.notify({ type: "negative", message: "Please select Date To!" });
    return false;
  }

  if (dateFrom.value > dateTo.value) {
    $q.notify({ type: "negative", message: "Invalid date range!" });
    return false;
  }

  return true;
};

const Extract = async () => {
  extracting.value = true;
  loading.value = true;

  try {
    const response = await tlExtractStore.extract(
      selectedBranch.value,
      moment(dateFrom.value).format("YYYY-MM-DD"),
      moment(dateTo.value).format("YYYY-MM-DD")
    );

    if (response.status == 200) {
      let { data } = response;

      const result = data.map((org, index) => ({
        no: index + 1,
        ...org,
      }));

      rows.value = result;
      hasData.value = true;
    }
  } catch (error) {
    $q.notify({
      type: "negative",
      message: error.response?.data?.message || error.message,
    });
  } finally {
    extracting.value = false;
    loading.value = false;
  }
};

onMounted(fetchBranches);
</script>

<template>
  <PageWrapper>
    <PageTitle />
    <CardContainer>
      <div class="row">
        <q-select
          hide-selected
          use-input
          fill-input
          emit-value
          map-options
          label="Branch"
          option-label="brloc"
          option-value="brcode"
          v-model="selectedBranch"
          outlined
          clearable
          @filter="filterBranch"
          :options="filtredBranch"
          class="col-xs-12 col-md-6 q-py-md q-px-md"
        />

        <q-input
          outlined
          label="From"
          readonly
          class="col-xs-12 col-md-3 q-pa-md"
          v-model="dateFrom"
          clearable
        >
          <template v-slot:prepend>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date
                  v-model="dateFrom"
                  mask="YYYY-MM-DD"
                  :default-year-month="
                    dateFrom
                      ? moment(dateFrom).format('YYYY/MM')
                      : moment().format('YYYY/MM')
                  "
                >
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>

        <q-input
          outlined
          label="To"
          readonly
          class="col-xs-12 col-md-3 q-pa-md"
          v-model="dateTo"
          clearable
        >
          <template v-slot:prepend>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date
                  v-model="dateTo"
                  mask="YYYY-MM-DD"
                  :default-year-month="
                    dateTo
                      ? moment(dateTo).format('YYYY/MM')
                      : moment().format('YYYY/MM')
                  "
                >
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
      </div>

      <div align="right">
        <q-btn
          label="Extract"
          color="primary"
          :loading="extracting"
          @click="Extract"
        />
      </div>
    </CardContainer>
    <CardContainer v-if="hasData">
      <q-table
        :dense="$q.screen.lt.md"
        :rows="filteredRows"
        :columns="columns"
        row-key="Wname"
        :loading="loading"
        :rows-per-page-options="[10, 20]"
        no-data-label="No Records Available."
      >
        <template v-slot:top-right>
          <q-input
            outlined
            borderless
            dense
            debounce="300"
            v-model="search"
            placeholder="Search by User ID"
          >
            <template v-slot:append>
              <q-icon name="search" />
            </template>
          </q-input>
        </template>
      </q-table>
    </CardContainer>
    <LoadingComponent :isSubmitting="loading" />
    <FormDialog :dialog="dialog" />
  </PageWrapper>
</template>

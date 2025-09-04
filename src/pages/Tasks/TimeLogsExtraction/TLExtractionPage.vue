<script setup lang="ts">
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import CardContainer from "src/components/CardContainer.vue";
import { useTLExtractStore } from "src/stores/Tasks/TimeLogsExtraction/time-log-extraction-store";
import { onMounted, ref } from "vue";
import { useUtilityStore } from "src/stores/Utilities/utility-store";
import { useQuasar } from "quasar";

const utilityStore = useUtilityStore();
const tlExtractStore = useTLExtractStore();
const $q = useQuasar();
const dateFrom = ref("");
const dateTo = ref("");
const branch = ref([]);
const filtredBranch = ref([]);
const selectedBranch = ref(null);
const extracting = ref(false);

const fetchBranches = async () => {
  const response = await utilityStore.getAllBranches("all");
  branch.value = response;
  filtredBranch.value = response;
};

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
  if (!validateInputs()) return;

  extracting.value = true;

  const response = await tlExtractStore.extract(
    selectedBranch.value,
    dateFrom.value,
    dateTo.value
  );
  if (response.status === 200) {
    extracting.value = false;
    return response;
  } else {
    extracting.value = false;
    return response;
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
          @filter="filterBranch"
          :options="filtredBranch"
          class="col-xs-12 col-md-4 q-py-md q-px-md"
        />

        <q-input
          outlined
          label="Date From"
          class="col-xs-12 col-md-4 q-pa-md"
          v-model="dateFrom"
        >
          <template v-slot:prepend>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="dateFrom" mask="YYYY-MM-DD">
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
          label="Date To"
          class="col-xs-12 col-md-4 q-pa-md"
          v-model="dateTo"
        >
          <template v-slot:prepend>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="dateTo" mask="YYYY-MM-DD">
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
  </PageWrapper>
</template>

<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import CardContainer from "src/components/CardContainer.vue";
import { ref, reactive } from "vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { SessionStorage, useQuasar } from "quasar";
import LoadingComponent from "src/components/LoadingComponent.vue";
import moment from "moment";
import { usePayrollAdjStore } from "src/stores/Reports/PayrollAdjustments/payroll-adj-store";
import { usePrintBlob } from "src/composables/usePrintBlob";

const now = moment();
const fetching = ref(false);
const $q = useQuasar();
const payrollAdjStore = usePayrollAdjStore();
const userID = SessionStorage.getItem("auth-store");
const { openBlobUrl } = usePrintBlob();
const InitialValues = {
  year: now.format("YYYY"),
  payfreq: "",
  month: "",
  type: "all",
  preparedBy: userID,
  checkedBy: 350,
  notedBy: 176,
  approvedBy: 413,
};

const formData = reactive(InitialValues);

const show = reactive({
  show: false,
  action: null,
  icon: "archive",
  title: "",
});

const extract = async () => {
  fetching.value = true;

  let nonHOpopup = "";
  let HOpopup = "";

  try {
    const nonHoResponse = await payrollAdjStore.extractDetails({
      ...formData,
      is_ho: 0,
    });

    nonHOpopup = nonHoResponse;

    const HoResponse = await payrollAdjStore.extractDetails({
      ...formData,
      is_ho: 1,
    });

    HOpopup = HoResponse;
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${
        error.response.data.message ||
        "No payroll adjustments found on this period."
      }`,
    });
  }

  if (nonHOpopup != "") {
    openBlobUrl(
      nonHOpopup,
      `${formData.type}-Branch-payroll_adjustments_${formData.month}/${formData.year}_${formData.payfreq}`,
    );
  }

  if (HOpopup != "") {
    openBlobUrl(
      HOpopup,
      `${formData.type}-HeadOffice-payroll_adjustments_${formData.month}/${formData.year}_${formData.payfreq}`,
    );
  }

  fetching.value = false;
  return;
};

const showDialog = () => {
  show.show = true;

  show.action = extract;

  show.title = "Generate payroll adjustment report?";
};
</script>

<template>
  <PageWrapper>
    <PageTitle />
    <CardContainer>
      <div class="row q-col-gutter-md">
        <div class="col-xs-12 col-md-3">
          <q-select
            outlined
            class="q-pa-md"
            :options="[
              {
                label: 'Monthly',
                value: 'Monthly',
              },
              {
                label: 'Semi-Monthly',
                value: 'Semi-Monthly',
              },
            ]"
            label="Pay Frequency"
            v-model="formData.payfreq"
            option-label="label"
            option-value="value"
            clearable
            emit-value
            map-options
          />
        </div>
        <div class="col-xs-12 col-md-3">
          <q-select
            outlined
            class="q-pa-md"
            :options="[
              { value: 'January', label: 'January' },
              { value: 'February', label: 'February' },
              { value: 'March', label: 'March' },
              { value: 'April', label: 'April' },
              { value: 'May', label: 'May' },
              { value: 'June', label: 'June' },
              { value: 'July', label: 'July' },
              { value: 'August', label: 'August' },
              { value: 'September', label: 'September' },
              { value: 'October', label: 'October' },
              { value: 'November', label: 'November' },
              { value: 'December', label: 'December' },
            ]"
            label="Month"
            v-model="formData.month"
            option-label="label"
            option-value="value"
            emit-value
            map-options
          />
        </div>

        <!-- Company -->
        <div class="col-xs-12 col-md-3">
          <q-select
            outlined
            class="q-pa-md"
            :options="[
              { label: +formData.year - 2, value: +formData.year - 2 },
              { label: +formData.year - 1, value: +formData.year - 1 },
              { label: +formData.year, value: +formData.year },
              { label: +formData.year + 1, value: +formData.year + 1 },
              { label: +formData.year + 2, value: +formData.year + 2 },
            ]"
            label="Year"
            v-model="formData.year"
            option-label="label"
            option-value="value"
            emit-value
            map-options
          />
        </div>
        <div class="col-xs-12 col-md-3">
          <q-select
            outlined
            class="q-pa-md"
            :options="[
              {
                label: 'All',
                value: 'all',
              },
              {
                label: 'Approved Only',
                value: 'approved',
              },
            ]"
            label="Report Type"
            v-model="formData.type"
            option-label="label"
            option-value="value"
            emit-value
            map-options
          />
        </div>
      </div>
      <div class="text-right q-mt-sm q-mr-sm">
        <q-btn
          class="q-mr-sm"
          color="primary"
          icon="print"
          label="Print Adjustments"
          @click="
            () => {
              showDialog(null, 'extract');
            }
          "
        />
      </div>
    </CardContainer>
  </PageWrapper>
  <LoadingComponent :isSubmitting="fetching" />
  <FormDialog :dialog="show" />
</template>

<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { ref, reactive, watch } from "vue";
import { redirect } from "./constants/route-names";
import { useQuasar } from "quasar";
import { useSuspensionEntryStore } from "src/stores/Employee/SuspensionEntry/suspension-store";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { suspension_details_columns, unrendered_suspension_columns } from "src/pages/Employee/SuspensionEntry/constants/columns";
import BranchSelector from "src/components/Selectors/BranchSelector.vue";
import { exportDataToCSV } from "src/hooks/exportToCSV";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import EGGroup from "src/assets/eg_group_new.png";
import { makeDateReadable } from "src/hooks/dateTimeFormatter";

const suspensionEntryStore = useSuspensionEntryStore();
const $q = useQuasar();
const loading = ref(false);
const link = redirect();
const filter = ref("");
const row_values = ref("");

const data = reactive({
    row: [],
    dump: [],
    Branches: '',
});

const suspension_details = reactive({
    show: false,
    info: null,
    suspension_dates: [],
});

const getDetails = async () => {
    loading.value = true;
    const formData = {
        Branch: data.Branches,
    };

    try {
        const response = await suspensionEntryStore.getUnrenderedSuspensions(formData);

        data.row = response;
        data.dump = response;
    } catch (err) {
        $q.notify({
            type: "negative",
            message: `No data found!`,
        });
    }
    loading.value = false;
};

const generateExcel = async () => {
    if (data.row.length > 0) {
        exportDataToCSV(data.row, "UNRENDERED_SUSPENSIONS_OF_" + data.Branches);
        $q.notify({
            type: "positive",
            message: `Downloading excel file please wait...`,
        });
        return;
    } else {
        $q.notify({
            type: "negative",
            message: `No Data!`,
        });
        return;
    }
};

const getRenderedSuspensions = async () => {
    loading.value = true;
    try {
        const response = await suspensionEntryStore.getRenderedSuspensions(row_values.value.violation_id);

        suspension_details.info = row_values.value;
        suspension_details.suspension_dates = response;
        suspension_details.show = true;


    } catch (err) {
        $q.notify({
            type: "negative",
            message: `No data found!`,
        });
    }
    loading.value = false;
};

const dialog = reactive({
    show: false,
    action: null,
    icon: "question_mark",
    title: "",
    label: "Confirm",
});

const confirmDialog = (value, type) => {

    row_values.value = value;

    switch (type) {
        case 'extract':
            dialog.action = generateExcel;
            dialog.title = "Download this report in excel format?";

            break;
        case 'view':
            dialog.action = getRenderedSuspensions;
            dialog.title = 'Fetch Rendered Suspensions?';
            break;
    }

    dialog.show = true;
};


watch(
    () => data.Branches,
    async (newVal, oldVal) => {
        if (newVal != '') {
            await getDetails();
        } else {
            data.row = [];
            data.dump = [];
        }
    }
);

</script>
<template>
    <PageWrapper>
        <div class="flex">
            <q-btn dense flat round color="primary" icon="arrow_back" class="q-pa-sm q-mr-sm self-center"
                @click="link.dashboard_page" />
            <PageTitle />
        </div>
        <q-table :dense="$q.screen.lt.md" :rows="data.row" :columns="unrendered_suspension_columns"
            row-key="violation_id" :filter="filter" :loading="loading"
            :rows-per-page-options="[10, 20, 30, 40, 50, data.row.length > 0 ? data.row.length : 60]"
            no-data-label="No Records Available.">
            <template v-slot:top>
                <BranchSelector :data="data" :css="'col-xs-12 col-md-4 q-pa-md'" :custom_label="'Branch'" />
                <q-space />
                <q-btn class="bg-primary text-white" flat align="center"
                    @click="confirmDialog(null, 'extract')">Generate Excel
                    <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                        Generate Excel
                    </q-tooltip>
                </q-btn>
                <q-space />
                <q-input borderless dense debounce="300" v-model="filter" placeholder="Search">
                    <template v-slot:append>
                        <q-icon name="search" />
                    </template>
                </q-input>
            </template>

            <template v-slot:body-cell-action="props">
                <q-td>
                    <q-btn dense round flat icon="visibility" align="center" @click="confirmDialog(props.row, 'view')">
                        <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                            View Suspension dates rendered
                        </q-tooltip>
                    </q-btn>
                </q-td>
            </template>
        </q-table>

        <LoadingComponent :isSubmitting="loading" />

        <!-- dialog -->
        <FormDialog :dialog="dialog" />
        <!-- Dialog -->
        <q-dialog v-model="suspension_details.show">
            <q-card style="width: 700px; max-width: 80vw">
                <q-card-section class="row items-center q-pb-none">
                    <div class="text-h6">Rendered Suspension(s)</div>
                    <q-space />
                    <q-btn icon="close" flat round dense v-close-popup />
                </q-card-section>

                <q-card-section class="q-pt-none">
                    <div class="row col-12 q-px-md" style="word-wrap: break-word">
                        <div class="q-px-md col-12">
                            <div class="row justify-center">
                                <div class="col-12" style="height: 130px; max-width: 650px">
                                    <q-img :src="EGGroup" style="height: 130px; max-width: 650px" fit="scale-down" />
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="row col-12">
                        <div class="col-6 q-pa-sm">
                            <div style="text-align: left; text-justify: inter-word">
                                <div class="row q-px-sm sub-header text-weight-bold" style="font-size: small">
                                    Name of Employee: {{ suspension_details['info'].Wname?.trim() }}
                                </div>
                                <div class="row col-12 q-px-sm sub-header text-weight-bold" style="font-size: small">
                                    Violation Date:
                                    {{ makeDateReadable(suspension_details['info'].violation_date) }}
                                </div>
                            </div>
                        </div>
                        <div class="col-6 q-pa-sm">
                            <div class="row q-px-sm sub-header text-weight-bold" style="font-size: small">
                                Violation: {{ suspension_details['info'].violation_type?.trim() }}
                            </div>
                            <div class="row q-px-sm sub-header text-weight-bold" style="font-size: small">
                                Unrendered Suspensions: {{ suspension_details['info'].remaining_suspensions_unrendered
                                }}
                            </div>
                        </div>
                        <div class="col-12 q-pa-sm">
                            <div class="row q-mt-md q-px-sm sub-header text-weight-bold" style="font-size: small">
                                Penalty: {{ suspension_details['info'].penalty?.trim() }}
                            </div>
                        </div>

                        <q-table class="col-12 q-mt-md q-pt-sm" title="Dates" dense
                            :rows="suspension_details.suspension_dates" :columns="suspension_details_columns"
                            row-key="no" :rows-per-page-options="[0]" no-data-label="No rendered suspensions yet.">
                        </q-table>
                    </div>
                </q-card-section>
            </q-card>
        </q-dialog>
    </PageWrapper>
</template>

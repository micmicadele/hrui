<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { makeDateReadable } from "src/hooks/dateTimeFormatter";
import { onMounted, ref, reactive, watch } from "vue";
import { SessionStorage, useQuasar } from "quasar";
import { columns, suspension_details_columns } from "./constants/columns";
import { useSuspensionEntryStore } from "src/stores/Employee/SuspensionEntry/suspension-store";
import ChipStatus from "./components/ChipStatus.vue";
import { returnLogo } from "src/hooks/companyLogos";
import LoadingComponent from "src/components/LoadingComponent.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";

const suspensionEntryStore = useSuspensionEntryStore();
const $q = useQuasar();
const loading = ref(false);
const filter = ref("");
const row_values = ref("");
const tab = ref("0");

const data = reactive({
    row: [],
    dump: [],
});

const getDetails = async () => {
    const formData = {
        Branch: '',
    };

    try {
        const response = await suspensionEntryStore.getUnrenderedSuspensions(formData);

        data.row = response;
        data.dump = response;
    } catch (err) {

    }
};

const dialog = reactive({
    show: false,
    action: null,
    icon: "",
    title: "",
    label: "",
});

const confirmDialog = (details, type) => {
    dialog.show = true;
    row_values.value = details;
};

watch(
    () => tab.value,
    (newVal, oldVal) => {
        rows.value = dump_val.value;
        if (newVal != "") {
            rows.value = rows.value.filter((row) => row.status == newVal);
        }
    }
);

onMounted(async () => {
    await getDetails();
});
</script>
<template>
    <PageWrapper>
        <PageTitle />
        <q-table :dense="$q.screen.lt.md" :rows="rows" :columns="columns" row-key="id" :filter="filter"
            :loading="loading" :rows-per-page-options="[10, 20]" no-data-label="No Records Available.">
            <template v-slot:top>
                <q-btn dense round flat icon="visibility" align="center"
                    @click="display_information(props.row.RecordNo)">
                    <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                        Generate
                    </q-tooltip>
                </q-btn>

                <q-space />

                <q-input borderless dense debounce="300" v-model="filter" placeholder="Search">
                    <template v-slot:append>
                        <q-icon name="search" />
                    </template>
                </q-input>
            </template>
            <template v-slot:body-cell-status="props">
                <q-td :props="props">
                    <ChipStatus :status="+props.row.status" />
                </q-td>
            </template>
            <template v-slot:body-cell-action="props">
                <q-td>
                    <q-btn dense round flat icon="visibility" align="center"
                        @click="display_information(props.row.RecordNo)">
                        <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                            View Details
                        </q-tooltip>
                    </q-btn>
                </q-td>
            </template>
        </q-table>

        <LoadingComponent :isSubmitting="loading" />
        <FormDialog :dialog="dialog" />

    </PageWrapper>
</template>

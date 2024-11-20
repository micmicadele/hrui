<script setup>
import { SessionStorage, useQuasar } from "quasar";
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { useStaffSchedStore } from "src/stores/Tasks/StaffScheduling/staff-scheduling-store";
import { onMounted, reactive, ref, watch } from "vue";
import { redirect } from "./constants/route-names";
import LoadingComponent from "src/components/LoadingComponent.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import ChipStatus from "./components/ChipStatus.vue";
import { columns } from "./constants/columns";


const $q = useQuasar();
const link = redirect();
const loading = ref(true);
const filter = ref("");
const row_val = ref();

const staffSchedStore = useStaffSchedStore();
const emp_id = SessionStorage.getItem("auth-store");

const rows = reactive({
    val: [],
    dump: [],
});

const details = reactive({
    year: new Date().getFullYear(),
    tab: "",
    filter: '',
});

const getDetails = async () => {
    const response = await staffSchedStore.getAllStaffSched();

    loading.value = false;
    return response;
};

const dialog = reactive({
    show: false,
    action: null,
    icon: "help",
    title: "",
    label: "Confirm",
});

const confirmAction = (row, type) => {
    row_val.value = row;
    dialog.show = true;
};

watch(
    () => details.tab,
    (newVal, oldVal) => {
        rows.val = rows.dump;
        if (newVal != "") {
            rows.val = rows.val.filter((row) => row.status == newVal);
        }
    }
);

onMounted(async () => {
    loading.value = true;

    rows.val = await getDetails();
    rows.dump = await rows.val;
});
</script>

<template>
    <PageWrapper>
        <PageTitle />
        <q-table :dense="$q.screen.lt.md" :rows="rows.val" :columns="columns" row-key="schedule_id"
            :filter="details.filter" :loading="loading" :rows-per-page-options="[10, 20]"
            no-data-label="No Records Available.">
            <template v-slot:top>
                <q-btn dense flat icon="add" label="New" color="primary" @click="link.add_page()" />
                <q-space />
                <q-tabs v-model="details.tab" narrow-indicator dense align="justify" class="text-secondary">
                    <q-tab :ripple="{ color: 'primary' }" name="" label="All" />
                    <q-tab :ripple="{ color: 'primary' }" name="0" label="Pending" />
                    <q-tab :ripple="{ color: 'primary' }" name="1" label="Approved" />
                    <q-tab :ripple="{ color: 'primary' }" name="2" label="Disapproved" />
                    <q-tab :ripple="{ color: 'primary' }" name="3" label="Cancelled" />
                </q-tabs>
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
                    <q-btn dense round flat icon="edit" align="center"
                        @click="confirmAction(props.row.schedule_id, 'edit')">
                        <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                            Edit
                        </q-tooltip>
                    </q-btn>
                    <q-btn dense round flat icon="print" align="center"
                        @click="confirmAction(props.row.schedule_id, 'print')">
                        <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                            Print
                        </q-tooltip>
                    </q-btn>
                </q-td>
            </template>
        </q-table>

        <!-- dialog -->
        <FormDialog :dialog="dialog" />
        <LoadingComponent :isSubmitting="loading" />
    </PageWrapper>
</template>

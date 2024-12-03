<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, ref } from "vue";
import { SessionStorage, useQuasar } from "quasar";
import { useRouter } from "vue-router";
import StaffSchedulingForm from "./StaffSchedulingForm.vue";
import { useStaffSchedStore } from "src/stores/Tasks/StaffScheduling/staff-scheduling-store";

const link = redirect();
const $q = useQuasar();
const staffSchedStore = useStaffSchedStore();
const isSubmitting = ref(false);
const router = useRouter();
const empid = SessionStorage.getItem("auth-store");

const initialValue = {
    Employee: '',
    division: '',
    Branches: '',
    period_from: '',
    period_to: '',
    staff: [],
    UserID: empid,
};

const dialog = reactive({
    show: false,
    action: null,
    icon: "save",
    title: "Save this schedule?",
    label: "Save",
});

const data = reactive(initialValue);


const storeData = async () => {
    isSubmitting.value = true;


    const formData = {
        ...data,
    };

    console.log(formData);
    return;
    try {
        const response = await staffSchedStore.saveStaffSched(formData);

        $q.notify({
            type: "positive",
            message: `${response.data.message}`,
        });

        link.dashboard_page();
    } catch (error) {
        $q.notify({
            type: "negative",
            message: `${error.response.data.message}`,
        });
    }
    isSubmitting.value = false;
};
</script>
<template>
    <PageWrapper>
        <div class="flex">
            <q-btn dense flat round color="primary" icon="arrow_back" class="q-pa-sm q-mr-sm self-center"
                @click="link.dashboard_page" />
            <PageTitle />
        </div>
        <StaffSchedulingForm :data="data" :action="storeData" :dialog="dialog" :isSubmitting="isSubmitting" />
    </PageWrapper>
</template>

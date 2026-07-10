<script setup>
import { onMounted } from "vue";
import PageTitle from "src/components/PageTitle.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { columns, months } from "./constants/columns";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import ManagersLogsFilters from "./components/ManagersLogsFilters.vue";
import ManagersLogsProfileCard from "./components/ManagersLogsProfileCard.vue";
import ManagersLogsTable from "./components/ManagersLogsTable.vue";
import { useManagersLogsPage } from "./composables/useManagersLogsPage";

const {
  details,
  dialog,
  employeeImage,
  employeeInfo,
  filterManagers,
  getManagers,
  isLoading,
  logs,
  managerOptions,
  openInitializeDialog,
  openUpdateDialog,
  yearOptions,
} = useManagersLogsPage();

onMounted(async () => {
  await getManagers();
});
</script>
<template>
  <PageWrapper>
    <PageTitle />

    <div class="q-py-xs" style="max-width: 100%">
      <q-expansion-item
        dense
        class="shadow-1 overflow-hidden"
        style="border-radius: 4px"
        icon="person"
        label="Profile"
        header-class="bg-blue-7 text-white"
        expand-icon-class="text-white"
        hide-expand-icon
      >
        <q-card>
          <q-card-section>
            <ManagersLogsFilters
              :loading="isLoading"
              :manager-options="managerOptions"
              :months="months"
              :year-options="yearOptions"
              :employee-id="details.EmpID"
              :month="details.month"
              :year="details.year"
              @extract="openInitializeDialog"
              @filter-managers="filterManagers"
              @update:employee-id="details.EmpID = $event"
              @update:month="details.month = $event"
              @update:year="details.year = $event"
            />

            <ManagersLogsProfileCard
              :employee-info="employeeInfo"
              :image-src="employeeImage"
            />
          </q-card-section>
        </q-card>
      </q-expansion-item>
    </div>

    <ManagersLogsTable
      :rows="logs"
      :columns="columns"
      @update-log="openUpdateDialog"
    />
  </PageWrapper>

  <FormDialog :dialog="dialog" />
  <LoadingComponent :isSubmitting="isLoading" />
</template>

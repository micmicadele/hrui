<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { toRefs } from "vue";
import DependentsInfo from "./components/Form/DependentsInfo.vue";
import PersonalInfo from "./components/Form/PersonalInfo.vue";
import EmploymentInfo from "./components/Form/EmploymentInfo.vue";
import EducationInfo from "./components/Form/EducationInfo.vue";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, action, dialog, submitting } = toRefs(props);

const showDialog = () => {
  dialog.value.icon = "save";
  dialog.value.title = "Are you sure you want to save the details?";
  dialog.value.label = "Save";
  dialog.value.action = action;
  dialog.value.show = true;
};
</script>
<template>
  <q-form @submit.prevent="action">
    <PersonalInfo :data="data" />

    <EmploymentInfo :data="data" />
    <EducationInfo :data="data" />
    <DependentsInfo :data="data" />
    <!--Dialog Component-->

    <FormDialog :dialog="dialog" />
    <!-- save form -->
    <div align="right">
      <q-btn
        :label="'Save'"
        :icon="'save'"
        color="primary"
        @click="showDialog"
        :loading="submitting"
      />
    </div>
  </q-form>
</template>

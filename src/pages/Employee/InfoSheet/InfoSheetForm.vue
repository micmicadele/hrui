<script setup>
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { ref, toRefs } from "vue";
import DependentsInfo from "./components/Form/DependentsInfo.vue";
import PersonalInfo from "./components/Form/PersonalInfo.vue";
import EmploymentInfo from "./components/Form/EmploymentInfo.vue";
import EducationInfo from "./components/Form/EducationInfo.vue";
import CardContainer from "src/components/CardContainer.vue";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  isSubmitting: Boolean,
});

const { data, action, dialog, isSubmitting } = toRefs(props);
const isEditing = ref(false);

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
    <CardContainer>
      <div align="right" class="q-gutted-md">
        <q-btn
          :label="'Save'"
          :icon="'save'"
          color="primary"
          @click="showDialog"
          :loading="isSubmitting"
        />
      </div>
    </CardContainer>
    <PersonalInfo :data="data" />
    <EmploymentInfo :data="data" />
    <EducationInfo :data="data" />
    <DependentsInfo :data="data" />

    <!-- save form -->
  </q-form>
  <!--Dialog Component-->
  <FormDialog :dialog="dialog" />
</template>

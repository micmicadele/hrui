<script setup>
import CardContainer from "src/components/CardContainer.vue";
import { reactive, toRefs, ref } from "vue";
import { steps } from "./constants/constants";
import { computed } from "vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { useQuasar } from "quasar";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, action, dialog, submitting } = toRefs(props);
const $q = useQuasar();

// State management

const currentTab = ref(1);

const activeStep = computed(() =>
  steps.find((step) => step.name === currentTab.value)
);

const nextForm = () => {
  if (currentTab.value < steps.length) currentTab.value += 1;

  if (steps.length == currentTab.value) {
    if (!data.value.date_of_incident) {
      $q.notify({ type: "negative", message: "Date of Incident is required before saving." });
      return;
    }
    dialog.value.show = true;
    dialog.value.action = action;
  }
};

const previousForm = () => {
  if (currentTab.value > 1) currentTab.value -= 1;
};
</script>

<template>
  <CardContainer>
    <q-tabs
      v-model="currentTab"
      class="text-primary"
      align="justify"
      horizontal
    >
      <q-tab
        v-for="step in steps"
        :key="step.name"
        :name="step.name"
        :label="step.title"
      />
    </q-tabs>

    <q-separator />

    <component
      :is="activeStep.component"
      :data="data"
      :title="activeStep.caption"
    />

    <!-- Navigation buttons -->
    <div class="q-mt-md q-gutter-sm" align="right">
      <q-btn
        v-if="currentTab > 1"
        color="primary"
        @click="previousForm"
        label="Go Back"
        icon="arrow_back"
      />
      <q-btn
        color="primary"
        @click="nextForm"
        :label="currentTab === steps.length ? 'Finish' : 'Next'"
        icon="arrow_forward"
      />
    </div>
  </CardContainer>
  <FormDialog :dialog="dialog" :isSubmitting="submitting" />
</template>

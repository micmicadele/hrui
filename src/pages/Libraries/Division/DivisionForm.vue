<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { toRefs } from "vue";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, action, dialog, submitting } = toRefs(props);
//hello poooo
const showDialog = () => {
  dialog.value.show = true;
  dialog.value.action = action;
};
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Division Information</p>
      <div class="row">
        <q-input
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          label="Branch Code"
          v-model="data.BrCode"
        />
        <q-input
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          label="Branch Name"
          v-model="data.BrLoc"
        />
      </div>
      <div class="row">
        <q-input
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          label="Business Name"
          v-model="data.BusName"
        />
        <q-input
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          label="Company"
          v-model="data.Company"
        />
      </div>

      <div class="row">
        <q-input
          outlined
          class="col-xs-12 col-md-4 q-py-md q-px-md"
          label="Company"
          v-model="data.Company"
        />
        <q-input
          outlined
          class="col-xs-12 col-md-4 q-py-md q-px-md"
          label="Main Address"
          v-model="data.Add1"
        />
        <q-input
          outlined
          class="col-xs-12 col-md-4 q-py-md q-px-md"
          label="Branch Address"
          v-model="data.BrAddress"
        />
      </div>

      <div class="row">
        <q-input
          outlined
          class="col-xs-12 col-md-3 q-py-md q-px-md"
          label="TIN Number"
          v-model="data.TIN"
        />
        <q-input
          outlined
          class="col-xs-12 col-md-3 q-py-md q-px-md"
          label="Email Address"
          v-model="data.Email"
        />
        <q-input
          outlined
          class="col-xs-12 col-md-3 q-py-md q-px-md"
          label="Cellphone Number"
          v-model="data.CellNum"
        />
        <q-input
          outlined
          class="col-xs-12 col-md-3 q-py-md q-px-md"
          label="Landline Number"
          v-model="data.Landline"
        />
      </div>

      <div align="right">
        <q-btn
          :label="dialog.label"
          :icon="dialog.icon"
          color="primary"
          @click="showDialog"
          :loading="submitting"
        />
      </div>
    </CardContainer>

    <!--Dialog Component-->
    <FormDialog :dialog="dialog" />
  </q-form>
</template>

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

const showDialog = () => {
  dialog.value.show = true;
  dialog.value.action = action;
};
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Trainor Information</p>
      <div class="row">
        <q-input
          outlined
          class="col-xs-12 col-md-4 q-py-md q-px-md"
          label="Trainer Name"
          v-model="data.trainor_name"
          lazy-rules
          :rules="[
            (val) => (val && val.length > 0) || 'Trainor Name is Required',
          ]"
        />
        <q-input
          outlined
          class="col-xs-12 col-md-4 q-py-md q-px-md"
          label="Contact Number"
          v-model="data.contact_number"
          lazy-rules
          :rules="[
            (val) => (val && val.length > 0) || 'Contact Number is Required',
          ]"
        />
        <q-input
          outlined
          class="col-xs-12 col-md-4 q-py-md q-px-md"
          label="Specialization"
          v-model="data.specialization"
          lazy-rules
          :rules="[
            (val) => (val && val.length > 0) || 'Specialization is Required',
          ]"
        />

        <q-input
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          label="Identification Card Presented"
          v-model="data.id_presented"
          lazy-rules
          :rules="[(val) => (val && val.length > 0) || 'ID is Required']"
        />

        <q-input
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          label="Identification Card #"
          v-model="data.id_number"
          lazy-rules
          :rules="[(val) => (val && val.length > 0) || 'ID # is Required']"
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

<script setup>
import CardContainer from "src/components/CardContainer.vue";
import { ref, toRefs, onMounted, reactive } from "vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { makeid } from "src/hooks/utilities";
import { useQuasar } from "quasar";

const $q = useQuasar();
const rowName = ref("");
const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  isSubmitting: Boolean,
});

const { data, action, dialog, isSubmitting } = toRefs(props);

const addRow = async () => {
  if (rowName.value == "") {
    $q.notify({
      type: "negative",
      message: `Please indicate row title.`,
    });
    return;
  }

  //create row data
  const rowData = {
    row: makeid(3),
    title: rowName.value,
  };

  data.value.rows.push(rowData);

  rowName.value = "";
};
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Set Organizational Chart</p>

      <div class="row">
        <q-input
          class="col-xs-12 col-md-10 q-ma-md"
          outlined
          type="text"
          label="Row Title"
          v-model="rowName"
        />
        <q-btn
          class="col-xs-12 col-md-1 q-ma-md"
          label="Add"
          icon="add"
          color="primary"
          @click="addRow"
        />
      </div>
      <hr />
      <div v-for="row in data.rows" :key="row.id" class="row text-center">
        <span class="col-12 text-weight-bold q-pa-md text-h5">{{
          row.title
        }}</span>

        <div class="row col-12">
          <q-input
            class="col-xs-12 col-md-10 q-ma-md"
            outlined
            type="text"
            label="Employee"
            v-model="rowName"
          />
          <q-btn
            class="col-xs-12 col-md-1 q-ma-md"
            label="Add"
            icon="add"
            color="primary"
            @click="addRow"
          />
        </div>
      </div>

      <hr />
      <div align="right">
        <q-btn
          class="q-mx-md q-my-md q-py-sm"
          icon="save"
          label="Save"
          color="black"
          @click="showDialog"
          :loading="isSubmitting"
        />
      </div>
    </CardContainer>

    <FormDialog :dialog="dialog" />
  </q-form>
  <LoadingComponent :isLoading="!pageLoaded" />
</template>

<style scoped>
.hint {
  margin-left: 24px;
  font-size: 12px;
  color: #666;
  margin-top: 0px;
}
</style>

<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { onMounted, reactive, ref, toRefs } from "vue";
import { useUtilityStore } from "src/stores/Utilities/utility-store";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, action, dialog, submitting } = toRefs(props);

const isEG = ref(true);

const showDialog = () => {
  dialog.value.show = true;
  dialog.value.action = action;
};

const branches = reactive({ main: [], options: [] });

const utilityStore = useUtilityStore();

const getDetails = async () => {
  const response = await utilityStore.getAllBranches("all");
  branches.options = branches.main = response;
  return;
};

onMounted(async () => {
  await getDetails();
});

const filterFn = (val, update, abort) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    branches.main = branches.options.filter(
      (v) => v.brloc.toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Holiday Information</p>
      <div class="row">
        <q-input
          outlined
          class="col-xs-12 col-md-4 q-py-md q-px-md"
          label="Holiday"
          v-model="data.CalDesc"
          lazy-rules
          :rules="[
            (val) => (val && val.length > 0) || 'Holiday Name is Required',
          ]"
        />

        <q-input
          outlined
          class="col-xs-12 col-md-4 q-py-md q-px-md"
          type="date"
          label="Date"
          v-model="data.CalDate"
          lazy-rules
          :rules="[(val) => (val && val.length > 0) || 'Date is Required']"
        />
        <q-select
          outlined
          class="col-xs-12 col-md-4 q-py-md q-px-md"
          :options="[{ Type: 'Legal' }, { Type: 'Special' }]"
          label="Holiday Type"
          v-model="data.HolType"
          option-label="Type"
          option-value="Type"
          emit-value
          map-options
          lazy-rules
          :rules="[
            (val) =>
              (val !== null && val !== undefined && val !== '') ||
              'Holiday Type is Required',
          ]"
        />
      </div>
      <div class="row q-mb-md q-gutter-md justify-center">
        <q-btn
          class="col-xs-12 col-md-1 q-pa-md"
          color="green"
          :icon="isEG ? 'person_2' : 'group'"
          dense
          :disable="data.is_editing"
          :label="isEG ? 'Non - EG' : 'EG Group'"
          @click="
            () => {
              if (isEG) {
                data.Branches = [];
              } else {
                data.NonEgBranch = '';
              }
              isEG = !isEG;
            }
          "
        />

        <q-select
          v-if="isEG"
          outlined
          use-chips
          dense
          use-input
          fill-input
          emit-value
          class="col-xs-12 col-md-10 q-pa-md"
          map-options
          stack-label
          :disable="data.is_editing"
          multiple
          @filter="filterFn"
          :options="branches.main"
          label="Select Branch"
          v-model="data.Branches"
          option-label="brloc"
          option-value="brloc"
        >
          <template v-if="data.Branches" v-slot:append>
            <q-icon
              name="cancel"
              @click.stop.prevent="data.Branches = null"
              class="cursor-pointer"
            />
          </template>

          <template v-slot:prepend>
            <q-icon name="location_on" class="cursor-pointer" />
          </template>
        </q-select>

        <q-input
          v-else
          list="branches"
          id="branches"
          name="branches"
          class="col-xs-12 col-md-10 q-pa-md"
          dense
          outlined
          label="Select Branch"
          v-model="data.NonEgBranch"
          :disable="data.is_editing"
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

    <datalist id="branches">
      <option
        v-for="branch in branches.options"
        :key="branch.brcode"
        :value="branch.brloc"
      ></option>
    </datalist>

    <!--Dialog Component-->
    <FormDialog :dialog="dialog" />
  </q-form>
</template>

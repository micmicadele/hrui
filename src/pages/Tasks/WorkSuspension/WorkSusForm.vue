<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { useUtilityStore } from "src/stores/Utilities/utility-store";
import { toRefs, ref, onMounted } from "vue";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, action, dialog, submitting } = toRefs(props);

const branches = ref([]);

const utilityStore = useUtilityStore();

const getBranches = async () => {
  const response = await utilityStore.getAllBranches("all");
  return response;
};

onMounted(async () => {
  branches.value = await getBranches();
});

const showDialog = () => {
  dialog.value.show = true;
  dialog.value.action = action;
};
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Suspension Information</p>
      <div class="row">
        <q-input
          outlined
          label="Date of Suspension"
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          v-model="data.dateSuspend"
        >
          <template v-slot:prepend>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="data.dateSuspend" mask="YYYY-MM-DD">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
        <q-select
          outlined
          class="col-xs-12 col-md-6 q-pa-md"
          :options="branches"
          label="Select Division"
          v-model="data.branch"
          option-label="brloc"
          option-value="brloc"
          emit-value
          map-options
        />

        <!-- from -->
        <q-input
          readonly
          outlined
          label="Start of Suspension (TIME)"
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          v-model="data.from"
        >
          <template v-slot:prepend>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <div class="q-gutter-md row items-start">
                  <q-date
                    v-model="data.from"
                    mask="YYYY-MM-DD HH:mm"
                    color="primary"
                  />
                  <q-time
                    v-model="data.from"
                    mask="YYYY-MM-DD HH:mm"
                    color="primary"
                  />
                </div>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
        <!-- to -->
        <q-input
          readonly
          outlined
          label="End of Suspension (TIME)"
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          v-model="data.to"
        >
          <template v-slot:prepend>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <div class="q-gutter-md row items-start">
                  <q-date
                    v-model="data.to"
                    mask="YYYY-MM-DD HH:mm"
                    color="primary"
                  />
                  <q-time
                    v-model="data.to"
                    mask="YYYY-MM-DD HH:mm"
                    color="primary"
                  />
                </div>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
        <!-- end -->
        <q-input
          outlined
          type="textarea"
          class="col-12 q-pa-md"
          label="Reason"
          v-model="data.reason"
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

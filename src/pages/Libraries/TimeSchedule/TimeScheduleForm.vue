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
      <p class="text-subtitle2">Time Schedule Information</p>
      <div class="row">
        <q-checkbox
          left-label
          v-model="data.NextDayLogOut"
          label="Next Day Log Out"
          checked-icon="task_alt"
          unchecked-icon="highlight_off"
        />

        <q-checkbox
          left-label
          v-model="data.isFlexi"
          label="Flexi Time"
          checked-icon="task_alt"
          unchecked-icon="highlight_off"
        />
      </div>

      <div class="row q-col-gutter-sm">
        <q-input
          outlined
          label="Description *"
          class="col-xs-12 col-md-6"
          type="text"
          v-model="data.description"
        />
        <q-input
          outlined
          label="Remarks *"
          class="col-xs-12 col-md-6"
          type="text"
          v-model="data.remarks"
        />
      </div>
      <!-- MONDAY -->
      <div class="row q-col-gutter-sm">
        <div class="col-12 text-h6">Monday</div>
      </div>
      <div class="row q-col-gutter-sm">
        <q-input
          outlined
          class="col-xs-12 col-md-6 col-lg-3 q-px-sm"
          label="Monday Time In 1"
          v-model="data.timein1"
          mask="time"
        >
          <template v-slot:append>
            <q-icon name="access_time" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-time v-model="data.timein1">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-time>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
        <q-input
          outlined
          class="col-xs-12 col-md-6 col-lg-3 q-px-sm"
          label="Monday Time Out 1"
          v-model="data.timeout1"
          mask="time"
        >
          <template v-slot:append>
            <q-icon name="access_time" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-time v-model="data.timeout1">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-time>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
        <q-input
          outlined
          class="col-xs-12 col-md-6 col-lg-3 q-px-sm"
          label="Monday Time In 2"
          v-model="data.timein2"
          mask="time"
        >
          <template v-slot:append>
            <q-icon name="access_time" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-time v-model="data.timein2">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-time>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
        <q-input
          outlined
          class="col-xs-12 col-md-6 col-lg-3 q-px-sm"
          label="Monday Time Out 2"
          v-model="data.timeout2"
          mask="time"
        >
          <template v-slot:append>
            <q-icon name="access_time" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-time v-model="data.timeout2">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-time>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
      </div>

      <!-- TUESDAY -->
      <div class="row q-col-gutter-sm">
        <div class="col-12 text-h6">Tuesday</div>
      </div>
      <div class="row q-col-gutter-sm">
        <q-input
          outlined
          class="col-xs-12 col-md-6 col-lg-3 q-px-sm"
          label="Tuesday Time In 1"
          v-model="data.timeintue1"
          mask="time"
        >
          <template v-slot:append>
            <q-icon name="access_time" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-time v-model="data.timein1">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-time>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
        <q-input
          outlined
          class="col-xs-12 col-md-6 col-lg-3 q-px-sm"
          label="Tuesday Time Out 1"
          v-model="data.timeouttue1"
          mask="time"
        >
          <template v-slot:append>
            <q-icon name="access_time" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-time v-model="data.timeouttue1">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-time>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
        <q-input
          outlined
          class="col-xs-12 col-md-6 col-lg-3 q-px-sm"
          label="Tuesday Time In 2"
          v-model="data.timeintue2"
          mask="time"
        >
          <template v-slot:append>
            <q-icon name="access_time" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-time v-model="data.timeintue2">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-time>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
        <q-input
          outlined
          class="col-xs-12 col-md-6 col-lg-3 q-px-sm"
          label="Tuesday Time Out 2"
          v-model="data.timeouttue2"
          mask="time"
        >
          <template v-slot:append>
            <q-icon name="access_time" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-time v-model="data.timeouttue2">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-time>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
      </div>
      <div class="q-pa-md" align="right">
        <q-btn
          :label="dialog.label"
          :icon="dialog.icon"
          color="indigo-14"
          @click="showDialog"
          :loading="submitting"
        />
      </div>
    </CardContainer>

    <!--Dialog Component-->
    <FormDialog :dialog="dialog" />
  </q-form>
</template>

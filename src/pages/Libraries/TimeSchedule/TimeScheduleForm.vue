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
          label="Description will be automatically generated."
          class="col-xs-12 col-md-6"
          type="text"
          placeholder="Description will be automatically generated."
          disable
          v-model="data.descript"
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
                <q-time v-model="data.timeintue1">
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
      <!-- WEDNESDAY -->
      <div class="row q-col-gutter-sm">
        <div class="col-12 text-h6">Wednesday</div>
      </div>
      <div class="row q-col-gutter-sm">
        <q-input
          outlined
          class="col-xs-12 col-md-6 col-lg-3 q-px-sm"
          label="Wednesday Time In 1"
          v-model="data.timeinwed1"
          mask="time"
        >
          <template v-slot:append>
            <q-icon name="access_time" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-time v-model="data.timeinwed1">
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
          label="Wednesday Time Out 1"
          v-model="data.timeoutwed1"
          mask="time"
        >
          <template v-slot:append>
            <q-icon name="access_time" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-time v-model="data.timeoutwed1">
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
          label="Wednesday Time In 2"
          v-model="data.timeinwed2"
          mask="time"
        >
          <template v-slot:append>
            <q-icon name="access_time" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-time v-model="data.timeinwed2">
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
          label="Wednesday Time Out 2"
          v-model="data.timeoutwed2"
          mask="time"
        >
          <template v-slot:append>
            <q-icon name="access_time" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-time v-model="data.timeoutwed2">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-time>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
      </div>

      <!-- THURSDAY -->
      <div class="row q-col-gutter-sm">
        <div class="col-12 text-h6">Thursday</div>
      </div>
      <div class="row q-col-gutter-sm">
        <q-input
          outlined
          class="col-xs-12 col-md-6 col-lg-3 q-px-sm"
          label="Thursday Time In 1"
          v-model="data.timeinthu1"
          mask="time"
        >
          <template v-slot:append>
            <q-icon name="access_time" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-time v-model="data.timeinthu1">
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
          label="Thursday Time Out 1"
          v-model="data.timeoutthu1"
          mask="time"
        >
          <template v-slot:append>
            <q-icon name="access_time" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-time v-model="data.timeoutthu1">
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
          label="Thursday Time In 2"
          v-model="data.timeinthu2"
          mask="time"
        >
          <template v-slot:append>
            <q-icon name="access_time" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-time v-model="data.timeinthu2">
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
          label="Thursday Time Out 2"
          v-model="data.timeoutthu2"
          mask="time"
        >
          <template v-slot:append>
            <q-icon name="access_time" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-time v-model="data.timeoutthu2">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-time>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
      </div>

      <!-- FRIDAY -->
      <div class="row q-col-gutter-sm">
        <div class="col-12 text-h6">Friday</div>
      </div>
      <div class="row q-col-gutter-sm">
        <q-input
          outlined
          class="col-xs-12 col-md-6 col-lg-3 q-px-sm"
          label="Friday Time In 1"
          v-model="data.timeinfri1"
          mask="time"
        >
          <template v-slot:append>
            <q-icon name="access_time" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-time v-model="data.timeinfri1">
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
          label="Friday Time Out 1"
          v-model="data.timeoutfri1"
          mask="time"
        >
          <template v-slot:append>
            <q-icon name="access_time" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-time v-model="data.timeoutfri1">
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
          label="Friday Time In 2"
          v-model="data.timeinfri2"
          mask="time"
        >
          <template v-slot:append>
            <q-icon name="access_time" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-time v-model="data.timeinfri2">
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
          label="Friday Time Out 2"
          v-model="data.timeoutfri2"
          mask="time"
        >
          <template v-slot:append>
            <q-icon name="access_time" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-time v-model="data.timeoutfri2">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-time>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
      </div>

      <!-- SATURDAY -->
      <div class="row q-col-gutter-sm">
        <div class="col-12 text-h6">Saturday</div>
      </div>
      <div class="row q-col-gutter-sm">
        <q-input
          outlined
          class="col-xs-12 col-md-6 col-lg-3 q-px-sm"
          label="Saturday Time In 1"
          v-model="data.timeinsat1"
          mask="time"
        >
          <template v-slot:append>
            <q-icon name="access_time" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-time v-model="data.timeinsat1">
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
          label="Saturday Time Out 1"
          v-model="data.timeoutsat1"
          mask="time"
        >
          <template v-slot:append>
            <q-icon name="access_time" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-time v-model="data.timeoutsat1">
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
          label="Saturday Time In 2"
          v-model="data.timeinsat2"
          mask="time"
        >
          <template v-slot:append>
            <q-icon name="access_time" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-time v-model="data.timeinsat2">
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
          label="Saturday Time Out 2"
          v-model="data.timeoutsat2"
          mask="time"
        >
          <template v-slot:append>
            <q-icon name="access_time" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-time v-model="data.timeoutsat2">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-time>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
      </div>

      <!-- SUNDAY -->
      <div class="row q-col-gutter-sm">
        <div class="col-12 text-h6">Sunday</div>
      </div>
      <div class="row q-col-gutter-sm">
        <q-input
          outlined
          class="col-xs-12 col-md-6 col-lg-3 q-px-sm"
          label="Sunday Time In 1"
          v-model="data.timeinsun1"
          mask="time"
        >
          <template v-slot:append>
            <q-icon name="access_time" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-time v-model="data.timeinsun1">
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
          label="Sunday Time Out 1"
          v-model="data.timeoutsun1"
          mask="time"
        >
          <template v-slot:append>
            <q-icon name="access_time" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-time v-model="data.timeoutsun1">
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
          label="Sunday Time In 2"
          v-model="data.timeinsun2"
          mask="time"
        >
          <template v-slot:append>
            <q-icon name="access_time" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-time v-model="data.timeinsun2">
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
          label="Sunday Time Out 2"
          v-model="data.timeoutsun2"
          mask="time"
        >
          <template v-slot:append>
            <q-icon name="access_time" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-time v-model="data.timeoutsun2">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-time>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
      </div>
      <!-- BUTTON -->
      <div class="q-pa-md" align="right">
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

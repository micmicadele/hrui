<script setup>
import { toRefs } from "vue";
import CardContainer from "../CardContainer.vue";
import HRMD from "src/assets/hrmd_logo.png";

const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);
</script>
<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show" persistent>
    <CardContainer>
      <q-card-section class="row items-center justify-center text-center">
        <div class="col">
          <div class="q-mx-auto">
            <q-img
              :src="HRMD"
              style="height: 100px; max-width: 310px"
              fit="scale-down"
            />
          </div>
        </div>
      </q-card-section>

      <div class="row">
        <div
          class="col-12 text-left"
          style="font-size: medium; word-wrap: break-word; text-align: justify"
        >
          <span class="q-pa-sm text-weight-bold">Hi {{ dialog.name }}!</span>
        </div>

        <div
          class="col-12 q-pt-md text-left text-weight-bold"
          style="font-size: medium"
        >
          <span class="q-pa-sm"
            >Please choose a language you are comfortable with.</span
          >
          <br />
          <br />
          <span class="q-pa-sm"
            >Mangyaring pumili ka ng wika na kumportable ka.</span
          >
        </div>
      </div>
      <q-card-actions class="q-pt-md justify-between">
        <q-btn
          dense
          flat
          label="Tagalog"
          color="primary"
          @click="dialog.action('Tagalog')"
          v-close-popup
        />
        <q-btn
          dense
          flat
          label="English"
          color="primary"
          @click="dialog.action('English')"
          v-close-popup
        />
      </q-card-actions>
    </CardContainer>
  </q-dialog>
</template>

<script setup>
import { toRefs } from "vue";
import CardContainer from "./CardContainer.vue";

const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);
</script>
<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show" persistent>
    <CardContainer>
      <q-card-section class="row items-center">
        <q-avatar
          class="col-12"
          :icon="dialog.icon"
          size="120px"
          text-color="black"
        />
      </q-card-section>
      <div class="row">
        <div
          class="col-12 text-left text-weight-bold"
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
          color="indigo-14"
          @click="dialog.action('tagalog')"
          v-close-popup
        />
        <q-btn
          dense
          flat
          label="English"
          color="indigo-14"
          @click="dialog.action('english')"
          v-close-popup
        />
      </q-card-actions>
    </CardContainer>
  </q-dialog>
</template>

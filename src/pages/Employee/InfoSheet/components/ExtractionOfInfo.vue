<script setup>
import { toRefs, ref } from "vue";

const props = defineProps({
  dialog: Object,
});

const { dialog: propsData } = toRefs(props);
</script>
<template>
  <q-dialog v-model="propsData.show">
    <q-card>
      <q-card-section>



      </q-card-section>
    </q-card>
  </q-dialog>
</template>

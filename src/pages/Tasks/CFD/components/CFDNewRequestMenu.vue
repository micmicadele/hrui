<script setup>
defineProps({
  canAddEnrollment: Boolean,
  canAddDismemberment: Boolean,
});

defineEmits(["select"]);
</script>

<template>
  <q-btn-dropdown
    color="primary"
    class="cfd-new-button"
    no-caps
    label="New"
    icon="add"
    menu-anchor="bottom left"
    menu-self="top left"
    :menu-offset="[0, 5]"
    content-class="cfd-new-menu-card"
  >
    <q-list separator class="cfd-new-menu">
      <q-item
        v-close-popup
        clickable
        :disable="!canAddEnrollment"
        @click="$emit('select', 'enrollment')"
      >
        <q-item-section avatar>
          <q-avatar icon="person_add" color="primary" text-color="white" />
        </q-item-section>
        <q-item-section>
          <q-item-label>Add Enrollment Request</q-item-label>
          <q-item-label caption>Calamity Fund Enrollment</q-item-label>
        </q-item-section>
      </q-item>

      <q-item
        v-close-popup
        clickable
        :disable="!canAddDismemberment"
        @click="$emit('select', 'dismemberment')"
      >
        <q-item-section avatar>
          <q-avatar icon="person_remove" color="primary" text-color="white" />
        </q-item-section>
        <q-item-section>
          <q-item-label>Add Dismemberment Request</q-item-label>
          <q-item-label caption>Calamity Fund Dismemberment</q-item-label>
        </q-item-section>
      </q-item>
    </q-list>
  </q-btn-dropdown>
</template>

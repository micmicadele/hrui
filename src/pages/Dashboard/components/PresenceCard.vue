<script setup>
import DashboardSectionCard from "./DashboardSectionCard.vue";
import placeHolder from "../../../assets/placeholder.png";

defineProps({
  title: {
    type: String,
    default: "Who’s In?",
  },
  people: {
    type: Array,
    default: () => [],
  },
});

const formatName = (value) => {
  if (!value || value.trim() === "") return "";
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
};
</script>

<template>
  <DashboardSectionCard :title="title">
    <q-list>
      <q-item v-for="person in people" :key="person.EmpID">
        <q-item-section avatar>
          <q-avatar>
            <img :src="person.img_src || placeHolder" />
          </q-avatar>
        </q-item-section>

        <q-item-section>
          <q-item-label>{{
            formatName(person.Fname) +
            (person.NickN && person.NickN.trim() !== ""
              ? ` "${formatName(person.NickN)}"`
              : "") +
            " " +
            formatName(person.Lname)
          }}</q-item-label>
          <q-item-label
            caption
            :class="person.is_in ? 'text-positive' : 'text-grey'"
          >
            {{ person.is_in ? "Online" : "Away" }}
          </q-item-label>
        </q-item-section>
      </q-item>
    </q-list>
  </DashboardSectionCard>
</template>

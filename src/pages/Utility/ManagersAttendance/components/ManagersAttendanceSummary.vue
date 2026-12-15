<script setup>
import CardContainer from "src/components/CardContainer.vue";

defineProps({
  formatMinutes: {
    type: Function,
    required: true,
  },
  summary: {
    type: Object,
    required: true,
  },
});
</script>

<template>
  <CardContainer>
    <div class="q-pa-md" align="center">
      <span class="text-h6">SUMMARY</span>
    </div>
    <div class="row q-pa-md">
      <table
        class="col"
        style="border: 1px solid black; border-collapse: collapse"
      ><tbody>
        <tr>
          <th>Required Working Hours</th>
          <th>Actual Hours Worked</th>
          <th>Excess Hours Worked</th>
          <th>Working Hours Lost</th>
        </tr>
        <tr align="center">
          <td>{{ formatMinutes(summary.required_rendered_hours) }}</td>
          <td>{{ formatMinutes(summary.total_rendered_hours) }}</td>
          <td>{{ formatMinutes(summary.excess_hours) ?? "-" }}</td>
          <td>{{ formatMinutes(summary.lost_hours) ?? "-" }}</td>
        </tr>
      </tbody></table>
    </div>
    <div class="row q-pa-md">
      <table
        class="col"
        style="border: 1px solid black; border-collapse: collapse"
      ><tbody>
        <tr>
          <th>Days Worked</th>
          <th>AWOP</th>
          <th>OB</th>
          <th>WFH</th>
          <th>EL</th>
          <th>SL</th>
          <th>VL</th>
          <th>PML</th>
          <th>BL</th>
          <th>HOL</th>
          <th>RD</th>
        </tr>
        <tr align="center">
          <td>{{ summary.total_days_of_month }}</td>
          <td>{{ summary.awop }}</td>
          <td>{{ summary.ob }}</td>
          <td>{{ summary.wfh }}</td>
          <td>{{ summary.el }}</td>
          <td>{{ summary.sl }}</td>
          <td>{{ summary.vl }}</td>
          <td>{{ summary.pl + summary.ml }}</td>
          <td>{{ summary.bl }}</td>
          <td>{{ summary.hol }}</td>
          <td>{{ summary.rd }}</td>
        </tr>
      </tbody></table>
    </div>
  </CardContainer>
</template>

// Import components
import EmployerDetails from "../components/Form/EmployerDetails.vue";
import InjuryDetails from "../components/Form/InjuryDetails.vue";
import PersonsInvolved from "../components/Form/PersonsInvolved.vue";
import MachineryDetails from "../components/Form/MachineryDetails.vue";
import EquipmentDetails from "../components/Form/EquipmentDetails.vue";
import ManpowerDetails from "../components/Form/ManpowerDetails.vue";
import PreventiveMeasures from "../components/Form/PreventiveMeasures.vue";
import CauseDetails from "../components/Form/CauseDetails.vue";
import NatureAndExtent from "../components/Form/NatureAndExtent.vue";

export const steps = [
  {
    name: 1,
    title: "Employer",
    caption: "Enter details about the employer or organization.",
    icon: "business",
    component: EmployerDetails,
  },
  {
    name: 2,
    title: "Injured/Ill Person(s)",
    caption: "List all affected personnel involved in the incident.",
    icon: "personal_injury",
    component: PersonsInvolved,
  },
  {
    name: 3,
    title: "Illness/Accident",
    caption: "Provide details of the illness or accident.",
    icon: "local_hospital",
    component: InjuryDetails,
  },
  {
    name: 4,
    title: "Nature & Extent of Injury/IES",
    caption: "Specify the nature and severity of injuries or illnesses.",
    icon: "healing",
    component: NatureAndExtent,
  },
  {
    name: 5,
    title: "Cause of Accident",
    caption: "Identify the cause or reason for the accident.",
    icon: "report_problem",
    component: CauseDetails,
  },
  {
    name: 6,
    title: "Control/Preventive Measures",
    caption: "Outline measures to prevent similar incidents.",
    icon: "security",
    component: PreventiveMeasures,
  },
  {
    name: 7,
    title: "Manpower Details",
    caption: "Provide manpower or staffing information.",
    icon: "groups",
    component: ManpowerDetails,
  },
  {
    name: 8,
    title: "Machinery & Tools",
    caption: "List machinery and tools involved in the incident.",
    icon: "build",
    component: MachineryDetails,
  },
  {
    name: 9,
    title: "Materials & Equipment",
    caption: "Specify materials and equipment linked to the incident.",
    icon: "inventory_2",
    component: EquipmentDetails,
  },
  {
    name: 10,
    title: "Review Details",
    caption: "Review the details before saving.",
    icon: "overview",
    component: EquipmentDetails,
  },
];

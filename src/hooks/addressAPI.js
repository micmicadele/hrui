import { ref, reactive, onMounted, h } from "vue";

//psgc url
const API_URL = "https://psgc.gitlab.io/api";

//maps data
const formatData = (data) => {
  const mapped = data
    .map((r) => ({ value: r.code, label: r.name }))
    .sort((a, b) => b.label - a.label);

  return mapped;
};

export const useAddress = () => {
  //state values
  const states = {
    //loading states
    fetching: {
      h: {
        region: true,
        province: false,
        city: false,
        brgy: false,
      },
      p: {
        region: true,
        province: false,
        city: false,
        brgy: false,
      },
    },

    //readonly states
    readonly: {
      h: {
        region: true,
        province: true,
        city: true,
        brgy: true,
      },
      p: {
        region: true,
        province: true,
        city: true,
        brgy: true,
      },
    },
  };
  //address vals
  const address = {
    h: {
      region: [],
      province: [],
      city: [],
      brgy: [],
    },
    p: {
      region: [],
      province: [],
      city: [],
      brgy: [],
    },
  };

  const address_data = reactive(address);
  const component_states = reactive(states);

  //fetching
  const fetchRegions = async () => {
    const response = await fetch(`${API_URL}/regions`);
    const address = await response.json();

    if (address.length > 0) {
      const data = await address;

      address_data["h"].region = formatData(data);

      component_states.fetching["h"].region = false;
      component_states.readonly["h"].region = false;

      address_data["p"].region = formatData(data);

      component_states.fetching["p"].region = false;
      component_states.readonly["p"].region = false;
    }
  };

  const fetchingProvinces = async (regionCode, type) => {
    const response = await fetch(`${API_URL}/regions/${regionCode}/provinces/`);
    const address = await response.json();

    if (address.length > 0) {
      const data = await address;

      address_data[type].province = formatData(data);
      component_states.fetching[type].province = false;
      component_states.readonly[type].province = false;
    }
  };

  const fetchCitiesIfNCR = async (regionCode, type) => {
    const response = await fetch(`${API_URL}/regions/${regionCode}/cities`);
    const address = await response.json();

    if (address.length > 0) {
      const data = await address;
      data.push({ code: "137606000", name: "Pateros" });
      address_data[type].city = formatData(data);
      component_states.fetching[type].city = false;
      component_states.readonly[type].city = false;
      component_states.fetching[type].province = false;
      component_states.readonly[type].province = true;
    }
  };

  const fetchingCities = async (provinceCode, type) => {
    const response = await fetch(
      `${API_URL}/provinces/${provinceCode}/cities-municipalities/`
    );
    const address = await response.json();

    if (address.length > 0) {
      const data = await address;

      address_data[type].city = formatData(data);
      component_states.fetching[type].city = false;
      component_states.readonly[type].city = false;
    }
  };

  const fetchingBrgys = async (cityCode, type) => {
    const response = await fetch(
      `${API_URL}/cities-municipalities/${cityCode}/barangays`
    );
    const address = await response.json();

    if (address.length > 0) {
      const data = await address;

      address_data[type].brgy = formatData(data);
      component_states.fetching[type].brgy = false;
      component_states.readonly[type].brgy = false;
    }
  };

  onMounted(() => {
    fetchRegions();
  });

  //handle functions
  const handleRegionChange = async (e, formData, type) => {
    address_data.provinces = [];
    address_data.cities = [];
    address_data.brgys = [];

    if (e.value === "130000000") {
      component_states.fetching[type].city = true;
      component_states.readonly[type].city = true;
      fetchCitiesIfNCR(e.value, type);
      formData[type + "province"] = "Metro Manila";
    } else {
      component_states.fetching[type].province = true;
      component_states.readonly[type].province = true;
      component_states.readonly[type].city = true;

      formData[type + "city"] = "";
      formData[type + "province"] = "";
      formData[type + "region"] = e.label;

      fetchingProvinces(e.value, type);
    }

    formData[type + "brgy"] = "";
    component_states.readonly[type].brgy = true;
  };

  const handleProvinceChange = async (e, formData, type) => {
    address_data.cities = [];
    address_data.brgys = [];

    formData[type + "city"] = "";
    formData[type + "brgy"] = "";
    formData[type + "province"] = e.label;

    component_states.fetching[type].city = true;
    component_states.readonly[type].city = true;
    component_states.readonly[type].brgy = true;

    fetchingCities(e.value, type);
  };

  const handleCityChange = async (e, formData, type) => {
    address_data.brgys = [];

    formData[type + "brgy"] = "";

    component_states.fetching[type].brgy = true;
    component_states.readonly[type].brgy = true;

    formData[type + "city"] = e.label;

    fetchingBrgys(e.value, type);
  };

  //export all functions insde
  return {
    address_data,
    component_states,
    handleRegionChange,
    handleProvinceChange,
    handleCityChange,
  };
};

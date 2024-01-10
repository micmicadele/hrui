import { ref, reactive, onMounted, readonly } from "vue";

const API_URL = "https://psgc.gitlab.io/api";

export const useAddress = () => {
  const regions = ref([]);
  const provinces = ref([]);
  const municipality = ref([]);
  const cities = ref([]);
  const barangays = ref([]);
  const isFetched = reactive({
    provinces: true,
    barangays: true,
    cities: true,
    municipality: true,

    pr_provinces: true,
    pr_barangays: true,
    pr_cities: true,
  });

  const address = reactive({
    regions,
    provinces,
    cities,
    barangays,
    municipality,
  });

  onMounted(() => {
    const fetchRegions = async () => {
      const response = await fetch(`${API_URL}/regions`);
      const address = await response.json();

      if (address.length > 0) {
        regions.value = address
          .map((r) => ({ value: r.code, label: r.name }))
          .sort((a, b) => b.label - a.label);
      }
    };

    fetchRegions();
  });

  const fetchProvinces = async (regionCode) => {
    const response = await fetch(`${API_URL}/regions/${regionCode}/provinces`);
    const address = await response.json();

    if (address.length > 0) {
      provinces.value = address
        .map((r) => ({ value: r.code, label: r.name }))
        .sort((a, b) => b.label - a.label);
    }
  };

  // fetch cities if ncr
  const fetchCitiesIfNCR = async (regionCode) => {
    const response = await fetch(`${API_URL}/regions/${regionCode}/cities`);
    const address = await response.json();

    if (address.length > 0) {
      cities.value = address
        .map((r) => ({ value: r.code, label: r.name }))
        .sort((a, b) => b.label - a.label);
    }
  };

  const fetchCities = async (provinceCode) => {
    const response = await fetch(`${API_URL}/provinces/${provinceCode}/cities`);
    const address = await response.json();

    if (address.length > 0) {
      cities.value = address
        .map((r) => ({ value: r.code, label: r.name }))
        .sort((a, b) => b.label - a.label);
    }
  };

  const fetchMunicipality = async (provinceCode) => {
    const response = await fetch(
      `${API_URL}/provinces/${provinceCode}/municipalities`
    );
    const address = await response.json();

    if (address.length > 0) {
      municipality.value = address
        .map((r) => ({ value: r.code, label: r.name }))
        .sort((a, b) => b.label - a.label);
    }
  };

  const fetchBarangays = async (cityCode) => {
    const response = await fetch(`${API_URL}/cities/${cityCode}/barangays`);
    const address = await response.json();

    if (address.length > 0) {
      barangays.value = address
        .map((r) => ({ value: r.code, label: r.name }))
        .sort((a, b) => b.label - a.label);
    }
  };

  const fetchMunicipalBarangays = async (cityCode) => {
    const response = await fetch(
      `${API_URL}/municipalities/${cityCode}/barangays`
    );
    const address = await response.json();

    if (address.length > 0) {
      barangays.value = address
        .map((r) => ({ value: r.code, label: r.name }))
        .sort((a, b) => b.label - a.label);
      isFetched.barangays = true;
    }
  };

  const handleRegionOnChange = (e, data) => {
    if (e.value === "130000000") {
      fetchCitiesIfNCR(e.value);

      // readonly
      isFetched.cities = false;
      isFetched.provinces = true;

      // reset option
      provinces.value = [];
      barangays.value = [];

      // reset field if changed
      data.province = "";
      data.city = "";
      data.barangay = "";
    } else {
      fetchProvinces(e.value);

      // readonly
      isFetched.provinces = false;

      // reset option
      cities.value = [];
      barangays.value = [];

      // reset field if changed
      data.province = "";
      data.city = "";
      data.barangay = "";
    }
  };

  const handleProvinceOnChange = async (e, data) => {
    if ((data.province ?? "") && data.municipality == null) {
      fetchCities(e.value);
    } else {
      fetchCities(e.value);
      fetchMunicipality(e.value);
    }
    isFetched.municipality = false;
    isFetched.cities = false;

    // reset option
    cities.value = [];
    barangays.value = [];

    // reset field if changed
    data.city = "";
    data.barangay = "";
    data.municipality = "";
  };

  const handleCitiesOnChange = (e, data) => {
    data.city ?? ""
      ? fetchBarangays(e.value)
      : fetchMunicipalBarangays(e.value);

    isFetched.barangays = false;

    // reset option
    barangays.value = [];

    // reset field if changed
    data.barangay = "";
  };

  // this is for 2nd address
  const handlePrRegionOnChange = (e, data) => {
    if (e.value === "130000000") {
      // fetch
      fetchCitiesIfNCR(e.value);

      // readonly
      isFetched.pr_cities = false;
      isFetched.pr_provinces = true;

      // reset option
      provinces.value = [];
      cities.value = [];
      barangays.value = [];

      // reset field if changed
      data.pr_province = "";
      data.pr_city = "";
      data.pr_barangay = "";
    } else {
      // fetch
      fetchProvinces(e.value);

      // readonly
      isFetched.pr_provinces = false;

      // reset option
      cities.value = [];
      barangays.value = [];

      // reset field if changed
      data.pr_province = "";
      data.pr_city = "";
      data.pr_barangay = "";
    }
  };

  const handlePrProvinceOnChange = (e, data) => {
    // fetch
    fetchCities(e.value);

    // readonly
    isFetched.pr_cities = false;

    // reset option
    cities.value = [];
    barangays.value = [];

    // reset field if changed
    data.pr_city = "";
    data.pr_barangay = "";
  };

  const handlePrCitiesOnChange = (e, data) => {
    // fetch
    fetchBarangays(e.value);

    // readonly
    isFetched.pr_barangays = false;

    // reset option
    barangays.value = [];

    // reset field if changed
    data.pr_barangay = "";
  };

  return {
    address,
    isFetched,
    fetchBarangays,
    fetchCities,
    fetchMunicipality,
    fetchMunicipalBarangays,
    fetchProvinces,

    // here is the first handler for permanent
    handleRegionOnChange,
    handleProvinceOnChange,
    handleCitiesOnChange,

    // here is second handler for provincial
    handlePrRegionOnChange,
    handlePrProvinceOnChange,
    handlePrCitiesOnChange,
  };
};

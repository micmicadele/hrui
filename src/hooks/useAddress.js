import { ref, reactive, onMounted, computed } from "vue";

const API_URL = "https://psgc.gitlab.io/api";

export const useAddress = () => {
  const regions = ref([]);
  const cities = ref([]);
  const barangays = ref([]);
  const isFetched = reactive({
    barangays: false,
    cities: false,
  });

  const data = reactive({ regions, cities, barangays });

  onMounted(() => {
    const fetchRegions = async () => {
      const response = await fetch(`${API_URL}/regions`);
      const data = await response.json();

      if (data.length > 0) {
        regions.value = data
          .map((r) => ({ value: r.code, label: r.name }))
          .sort((a, b) => b.label - a.label);
      }
    };

    fetchRegions();
  });

  const fetchCities = async (regionCode) => {
    const response = await fetch(`${API_URL}/regions/${regionCode}/cities`);
    const data = await response.json();

    if (data.length > 0) {
      cities.value = data
        .map((r) => ({ value: r.code, label: r.name }))
        .sort((a, b) => b.label - a.label);
      isFetched.cities = true;
    }
  };

  const fetchBarangays = async (cityCode) => {
    const response = await fetch(`${API_URL}/cities/${cityCode}/barangays`);
    const data = await response.json();

    if (data.length > 0) {
      barangays.value = data
        .map((r) => ({ value: r.code, label: r.name }))
        .sort((a, b) => b.label - a.label);
      isFetched.barangays = true;
    }
  };

  const handleRegionOnChange = (e) => {
    fetchCities(e.value);
  };

  const handleCitiesOnChange = (e) => {
    fetchBarangays(e.value);
  };

  return {
    data,
    isFetched,
    handleRegionOnChange,
    handleCitiesOnChange,
  };
};

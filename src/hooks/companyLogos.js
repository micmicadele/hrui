import ChapelsLogo from "src/assets/chapels.jpg";
import PLMLogo from "src/assets/primelegacy.png";
import VenturesLogo from "src/assets/batven.jpg";
import GardensLogo from "src/assets/eg_logo.png";
import CrematoryLogo from "src/assets/ecc_logo.png";
import ConstructionLogo from "src/assets/egcdc_logo.jpg";

const logos = {
  Chapels: ChapelsLogo,
  KIA: PLMLogo,
  Ventures: VenturesLogo,
  Gardens: GardensLogo,
  Crematory: CrematoryLogo,
  Construction: ConstructionLogo,
};

const branchMapping = {
  "Eternal Chapels - Batangas": "Chapels",
  "Eternal Chapels - Divisoria": "Chapels",
  "Eternal Chapels - Naga": "Chapels",
  "Eternal Chapels - Cagayan De Oro": "Chapels",
  "Eternal Chapels - Cabuyao": "Chapels",
  "Eternal Chapels - Cabanatuan": "Chapels",
  "Eternal Chapels - Head Office": "Chapels",
  "KIA - Batangas": "KIA",
  "Batangas Ventures": "Ventures",
  "Eternal Crematory - Head Office": "Crematory",
  "Eternal Crematory - Baesa": "Crematory",
  "Eternal Crematory - Balagtas": "Crematory",
  "Eternal Crematory - Binan": "Crematory",
  "Eternal Crematory - Cabanatuan": "Crematory",
  "Eternal Crematory - Cagayan De Oro": "Crematory",
  "Eternal Crematory - Dagupan": "Crematory",
  "Eternal Crematory - Lipa": "Crematory",
  "Eternal Crematory - Naga": "Crematory",
  "Eternal Crematory - Sta. Rosa": "Crematory",
  "Eternal Construction - Baesa": "Construction",
  "Eternal Construction - Batangas": "Construction",
  "Eternal Construction - Binan": "Construction",
  "Eternal Construction - Cabanatuan": "Construction",
  "Eternal Construction - Cabuyao": "Construction",
  "Eternal Construction - Cagayan De Oro": "Construction",
  "Eternal Construction - Concepcion": "Construction",
  "Eternal Construction - Dagupan": "Construction",
  "Eternal Construction - Lipa": "Construction",
  "Eternal Construction - Naga": "Construction",
  "Eternal Construction - Sta. Rosa": "Construction",
};

export const checkLogo = (brName) => {
  const logoKey = branchMapping[brName] || "Gardens";
  return logos[logoKey];
};

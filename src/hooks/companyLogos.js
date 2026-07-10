import ChapelsLogo from "src/assets/chapels.jpg";
import PLMLogo from "src/assets/primelegacy.png";
import VenturesLogo from "src/assets/batven.jpg";
import GardensLogo from "src/assets/eg_logo.png";
import CrematoryLogo from "src/assets/ecc_logo.png";
import ConstructionLogo from "src/assets/egcdc_logo.jpg";

const logos = {
  MORTUARY: ChapelsLogo,
  KIA: PLMLogo,
  VENTURES: VenturesLogo,
  EGMPC: GardensLogo,
  CREMATORY: CrematoryLogo,
  CONSTRUCTION: ConstructionLogo,
};

const branchMapping = {
  "Eternal Chapels - Batangas": "MORTUARY",
  "Eternal Chapels - Divisoria": "MORTUARY",
  "Eternal Chapels - Naga": "MORTUARY",
  "Eternal Chapels - Cagayan De Oro": "MORTUARY",
  "Eternal Chapels - Cabuyao": "MORTUARY",
  "Eternal Chapels - Cabanatuan": "MORTUARY",
  "Eternal Chapels - Head Office": "MORTUARY",
  "KIA - Batangas": "KIA",
  "Batangas Ventures": "VENTURES",
  "Eternal Crematory - Head Office": "CREMATORY",
  "Eternal Crematory - Baesa": "CREMATORY",
  "Eternal Crematory - Balagtas": "CREMATORY",
  "Eternal Crematory - Binan": "CREMATORY",
  "Eternal Crematory - Cabanatuan": "CREMATORY",
  "Eternal Crematory - Cagayan De Oro": "CREMATORY",
  "Eternal Crematory - Dagupan": "CREMATORY",
  "Eternal Crematory - Lipa": "CREMATORY",
  "Eternal Crematory - Naga": "CREMATORY",
  "Eternal Crematory - Sta. Rosa": "CREMATORY",
  "Eternal Construction - Baesa": "CONSTRUCTION",
  "Eternal Construction - Batangas": "CONSTRUCTION",
  "Eternal Construction - Binan": "CONSTRUCTION",
  "Eternal Construction - Cabanatuan": "CONSTRUCTION",
  "Eternal Construction - Cabuyao": "CONSTRUCTION",
  "Eternal Construction - Cagayan De Oro": "CONSTRUCTION",
  "Eternal Construction - Concepcion": "CONSTRUCTION",
  "Eternal Construction - Dagupan": "CONSTRUCTION",
  "Eternal Construction - Lipa": "CONSTRUCTION",
  "Eternal Construction - Naga": "CONSTRUCTION",
  "Eternal Construction - Sta. Rosa": "CONSTRUCTION",
};

export const checkLogo = (brName) => {
  const logoKey = branchMapping[brName] || "EGMPC";
  return logos[logoKey];
};

export const returnLogo = (company) => {
  const logoKey = company ? company : "EGMPC";
  return logos[logoKey];
};

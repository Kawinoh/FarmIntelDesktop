export const kenyaRegions = [
  "Nairobi",
  "Kiambu",
  "Nakuru",
  "Uasin Gishu",
  "Meru",
  "Kisumu",
  "Kakamega",
  "Mombasa",
  "Machakos",
  "Garissa"
];

export const monthOptions = [
  { value: 1, label: "January" },
  { value: 2, label: "February" },
  { value: 3, label: "March" },
  { value: 4, label: "April" },
  { value: 5, label: "May" },
  { value: 6, label: "June" },
  { value: 7, label: "July" },
  { value: 8, label: "August" },
  { value: 9, label: "September" },
  { value: 10, label: "October" },
  { value: 11, label: "November" },
  { value: 12, label: "December" }
];

const regionProfiles = {
  Nairobi: {
    conditions: "Cool highland peri-urban zone with bimodal rainfall.",
    crops: {
      longRains: ["Maize", "Beans", "Kale", "Spinach"],
      shortRains: ["Tomatoes", "Capsicum", "French Beans", "Onions"],
      dry: ["Drip-irrigated Tomatoes", "Lettuce", "Herbs"]
    },
    pests: {
      longRains: ["Fall armyworm", "Bean aphids"],
      shortRains: ["Late blight", "Whiteflies"],
      dry: ["Spider mites", "Thrips"]
    },
    marketAdvice: "Supply premium produce to Nairobi Wakulima and City Park markets."
  },
  Kiambu: {
    conditions: "Humid highland climate suitable for horticulture and dairy-linked fodder.",
    crops: {
      longRains: ["Potatoes", "Maize", "Beans", "Napier grass"],
      shortRains: ["Tomatoes", "Cabbages", "Carrots", "Spinach"],
      dry: ["Irrigated Vegetables", "Greenhouse Tomatoes", "Herbs"]
    },
    pests: {
      longRains: ["Cutworms", "Leaf miners"],
      shortRains: ["Black rot", "Tuta absoluta"],
      dry: ["Red spider mites", "Powdery mildew"]
    },
    marketAdvice: "Target Nairobi bulk buyers and Kiambu aggregation centers."
  },
  Nakuru: {
    conditions: "Mixed highland zone with grain and horticultural production.",
    crops: {
      longRains: ["Maize", "Wheat", "Beans", "Potatoes"],
      shortRains: ["Onions", "Tomatoes", "Green grams", "Cabbage"],
      dry: ["Irrigated Onion", "Forage Sorghum", "Kales"]
    },
    pests: {
      longRains: ["Stem borer", "Armyworm"],
      shortRains: ["Early blight", "Aphids"],
      dry: ["Thrips", "Rust disease"]
    },
    marketAdvice: "Sell grains via Nakuru central depots and tomatoes to Nairobi wholesalers."
  },
  "Uasin Gishu": {
    conditions: "Major cereal belt with cool temperatures and reliable long-rain season.",
    crops: {
      longRains: ["Maize", "Wheat", "Barley", "Beans"],
      shortRains: ["Potatoes", "Green peas", "Canola", "Vegetables"],
      dry: ["Forage crops", "Irrigated potato nursery", "Short-cycle beans"]
    },
    pests: {
      longRains: ["Maize lethal necrosis risk", "Armyworm"],
      shortRains: ["Late blight", "Bean rust"],
      dry: ["Storage weevils", "Mites"]
    },
    marketAdvice: "Compare Eldoret and Nakuru grain buyers for best margin timing."
  },
  Meru: {
    conditions: "Agro-ecological diversity from highland tea zones to dry lowlands.",
    crops: {
      longRains: ["Coffee", "Tea", "Maize", "Beans"],
      shortRains: ["Miraa intercrops", "Bananas", "Tomatoes", "Onions"],
      dry: ["Sorghum", "Cowpeas", "Irrigated vegetables"]
    },
    pests: {
      longRains: ["Coffee berry disease", "Armyworm"],
      shortRains: ["Banana weevils", "Fruit flies"],
      dry: ["Aphids", "Mite infestations"]
    },
    marketAdvice: "Use Meru and Embu routes for horticulture; monitor Nairobi demand for tomatoes."
  },
  Kisumu: {
    conditions: "Lake basin with warm temperatures and strong short-rain cropping potential.",
    crops: {
      longRains: ["Rice", "Maize", "Sorghum", "Groundnuts"],
      shortRains: ["Tomatoes", "Kales", "Watermelon", "Beans"],
      dry: ["Irrigated rice", "Vegetables", "Cowpeas"]
    },
    pests: {
      longRains: ["Rice blast", "Stem borers"],
      shortRains: ["Tomato blight", "Fruit fly"],
      dry: ["Aphids", "Thrips"]
    },
    marketAdvice: "Watch Kisumu and Kakamega prices; tomatoes often premium in Mombasa."
  },
  Kakamega: {
    conditions: "High rainfall western zone with sugarcane and mixed food crops.",
    crops: {
      longRains: ["Sugarcane", "Maize", "Beans", "Bananas"],
      shortRains: ["Vegetables", "Groundnuts", "Soya", "Sweet potatoes"],
      dry: ["Short-cycle beans", "Irrigated kales", "Cassava"]
    },
    pests: {
      longRains: ["Maize streak virus", "Armyworm"],
      shortRains: ["Bean anthracnose", "Aphids"],
      dry: ["Mealybugs", "Mites"]
    },
    marketAdvice: "Leverage Kakamega, Kisumu, and Eldoret for price arbitrage."
  },
  Mombasa: {
    conditions: "Coastal hot-humid zone where irrigation and salinity management are key.",
    crops: {
      longRains: ["Cassava", "Coconut", "Green grams", "Sesame"],
      shortRains: ["Tomatoes", "Okra", "Chili", "Cowpeas"],
      dry: ["Drip-irrigated vegetables", "Watermelon", "Sorghum"]
    },
    pests: {
      longRains: ["Cassava mosaic", "Coconut pests"],
      shortRains: ["Fruit flies", "Bacterial wilt"],
      dry: ["Whiteflies", "Red spider mites"]
    },
    marketAdvice: "Export-grade vegetables and coastal tomato demand usually peak in holiday months."
  },
  Machakos: {
    conditions: "Semi-arid area with strong potential for drought-tolerant crops.",
    crops: {
      longRains: ["Green grams", "Cowpeas", "Sorghum", "Pigeon peas"],
      shortRains: ["Maize (short-cycle)", "Beans", "Onions", "Tomatoes"],
      dry: ["Millet", "Sorghum", "Irrigated onion"]
    },
    pests: {
      longRains: ["Quelea birds", "Armyworm"],
      shortRains: ["Aphids", "Pod borers"],
      dry: ["Mites", "Termites"]
    },
    marketAdvice: "Pulse crops perform well in Nairobi and Mombasa wholesale chains."
  },
  Garissa: {
    conditions: "Arid to semi-arid climate requiring water-smart and resilient crop choices.",
    crops: {
      longRains: ["Sorghum", "Millet", "Cowpeas", "Sesame"],
      shortRains: ["Green grams", "Cowpeas", "Watermelon", "Onions"],
      dry: ["Drought beans", "Forage sorghum", "Irrigated onions"]
    },
    pests: {
      longRains: ["Locust risk", "Stem borers"],
      shortRains: ["Pod borers", "Leaf spots"],
      dry: ["Mites", "Termites"]
    },
    marketAdvice: "Ship drought-tolerant pulses to Nairobi and Garissa municipal markets."
  }
};

export function getSeasonByMonth(month) {
  if ([3, 4, 5].includes(month)) {
    return { key: "longRains", label: "Long Rains (Mar-May)" };
  }
  if ([10, 11, 12].includes(month)) {
    return { key: "shortRains", label: "Short Rains (Oct-Dec)" };
  }
  return { key: "dry", label: "Dry/Transition Season" };
}

export function buildRegionalAdvice(region, month) {
  const selectedRegion = kenyaRegions.includes(region) ? region : "Nairobi";
  const profile = regionProfiles[selectedRegion];
  const season = getSeasonByMonth(month);
  const crops = profile.crops[season.key] || [];
  const pests = profile.pests[season.key] || [];

  return {
    region: selectedRegion,
    season: season.label,
    conditions: profile.conditions,
    crops,
    pests,
    marketAdvice: profile.marketAdvice,
    activities: [
      `Land preparation and seed planning for ${season.label}.`,
      `Plant ${crops.slice(0, 2).join(" and ")} in staggered blocks to reduce weather risk.`,
      `Scout early for ${pests[0] || "common pests"} every 5-7 days.`,
      "Track costs and expected market windows before harvest."
    ]
  };
}

export const nationalPlantingActivities = [
  { region: "Nairobi", crop: "Tomatoes", activity: "Seedling transplanting", bestWindow: "Oct-Nov" },
  { region: "Kiambu", crop: "Potatoes", activity: "Ridging and certified seed planting", bestWindow: "Mar-Apr" },
  { region: "Nakuru", crop: "Wheat", activity: "Early planting with basal fertilizer", bestWindow: "Mar-May" },
  { region: "Uasin Gishu", crop: "Maize", activity: "Planting and top dressing", bestWindow: "Apr-May" },
  { region: "Meru", crop: "Coffee", activity: "Flowering nutrition and pest checks", bestWindow: "Mar-May" },
  { region: "Kisumu", crop: "Rice", activity: "Nursery prep and paddy transplanting", bestWindow: "Mar-Jun" },
  { region: "Kakamega", crop: "Sugarcane", activity: "Set placement and weed control", bestWindow: "Feb-May" },
  { region: "Mombasa", crop: "Cassava", activity: "Stem cutting establishment", bestWindow: "Apr-Jun" },
  { region: "Machakos", crop: "Green grams", activity: "Direct seeding and thinning", bestWindow: "Oct-Nov" },
  { region: "Garissa", crop: "Sorghum", activity: "Dryland sowing with moisture conservation", bestWindow: "Oct-Dec" }
];

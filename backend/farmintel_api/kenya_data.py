KENYA_REGIONS = [
    "Nairobi",
    "Kiambu",
    "Nakuru",
    "Uasin Gishu",
    "Meru",
    "Kisumu",
    "Kakamega",
    "Mombasa",
    "Machakos",
    "Garissa",
]

REGION_PROFILES = {
    "Nairobi": {
        "conditions": "Cool highland peri-urban zone with bimodal rainfall.",
        "crops": {
            "long_rains": ["Maize", "Beans", "Kale", "Spinach"],
            "short_rains": ["Tomatoes", "Capsicum", "French Beans", "Onions"],
            "dry": ["Drip-irrigated Tomatoes", "Lettuce", "Herbs"],
        },
        "pests": {
            "long_rains": ["Fall armyworm", "Bean aphids"],
            "short_rains": ["Late blight", "Whiteflies"],
            "dry": ["Spider mites", "Thrips"],
        },
        "market_advice": "Supply premium produce to Nairobi Wakulima and City Park markets.",
    },
    "Kiambu": {
        "conditions": "Humid highland climate suitable for horticulture and dairy-linked fodder.",
        "crops": {
            "long_rains": ["Potatoes", "Maize", "Beans", "Napier grass"],
            "short_rains": ["Tomatoes", "Cabbages", "Carrots", "Spinach"],
            "dry": ["Irrigated Vegetables", "Greenhouse Tomatoes", "Herbs"],
        },
        "pests": {
            "long_rains": ["Cutworms", "Leaf miners"],
            "short_rains": ["Black rot", "Tuta absoluta"],
            "dry": ["Red spider mites", "Powdery mildew"],
        },
        "market_advice": "Target Nairobi bulk buyers and Kiambu aggregation centers.",
    },
    "Nakuru": {
        "conditions": "Mixed highland zone with grain and horticultural production.",
        "crops": {
            "long_rains": ["Maize", "Wheat", "Beans", "Potatoes"],
            "short_rains": ["Onions", "Tomatoes", "Green grams", "Cabbage"],
            "dry": ["Irrigated Onion", "Forage Sorghum", "Kales"],
        },
        "pests": {
            "long_rains": ["Stem borer", "Armyworm"],
            "short_rains": ["Early blight", "Aphids"],
            "dry": ["Thrips", "Rust disease"],
        },
        "market_advice": "Sell grains via Nakuru depots and tomatoes to Nairobi wholesalers.",
    },
    "Uasin Gishu": {
        "conditions": "Major cereal belt with cool temperatures and reliable long-rain season.",
        "crops": {
            "long_rains": ["Maize", "Wheat", "Barley", "Beans"],
            "short_rains": ["Potatoes", "Green peas", "Canola", "Vegetables"],
            "dry": ["Forage crops", "Irrigated nursery potatoes", "Short-cycle beans"],
        },
        "pests": {
            "long_rains": ["Maize lethal necrosis risk", "Armyworm"],
            "short_rains": ["Late blight", "Bean rust"],
            "dry": ["Storage weevils", "Mites"],
        },
        "market_advice": "Compare Eldoret and Nakuru grain buyers for best margin timing.",
    },
    "Meru": {
        "conditions": "Agro-ecological diversity from highland tea zones to dry lowlands.",
        "crops": {
            "long_rains": ["Coffee", "Tea", "Maize", "Beans"],
            "short_rains": ["Bananas", "Tomatoes", "Onions", "Cowpeas"],
            "dry": ["Sorghum", "Cowpeas", "Irrigated vegetables"],
        },
        "pests": {
            "long_rains": ["Coffee berry disease", "Armyworm"],
            "short_rains": ["Banana weevils", "Fruit flies"],
            "dry": ["Aphids", "Mite infestations"],
        },
        "market_advice": "Use Meru and Embu routes for horticulture; monitor Nairobi tomato demand.",
    },
    "Kisumu": {
        "conditions": "Lake basin with warm temperatures and strong short-rain cropping potential.",
        "crops": {
            "long_rains": ["Rice", "Maize", "Sorghum", "Groundnuts"],
            "short_rains": ["Tomatoes", "Kales", "Watermelon", "Beans"],
            "dry": ["Irrigated rice", "Vegetables", "Cowpeas"],
        },
        "pests": {
            "long_rains": ["Rice blast", "Stem borers"],
            "short_rains": ["Tomato blight", "Fruit fly"],
            "dry": ["Aphids", "Thrips"],
        },
        "market_advice": "Watch Kisumu and Kakamega prices; tomatoes often premium in Mombasa.",
    },
    "Kakamega": {
        "conditions": "High rainfall western zone with sugarcane and mixed food crops.",
        "crops": {
            "long_rains": ["Sugarcane", "Maize", "Beans", "Bananas"],
            "short_rains": ["Vegetables", "Groundnuts", "Soya", "Sweet potatoes"],
            "dry": ["Short-cycle beans", "Irrigated kales", "Cassava"],
        },
        "pests": {
            "long_rains": ["Maize streak virus", "Armyworm"],
            "short_rains": ["Bean anthracnose", "Aphids"],
            "dry": ["Mealybugs", "Mites"],
        },
        "market_advice": "Leverage Kakamega, Kisumu, and Eldoret market windows.",
    },
    "Mombasa": {
        "conditions": "Coastal hot-humid zone where irrigation and salinity management are key.",
        "crops": {
            "long_rains": ["Cassava", "Coconut", "Green grams", "Sesame"],
            "short_rains": ["Tomatoes", "Okra", "Chili", "Cowpeas"],
            "dry": ["Drip-irrigated vegetables", "Watermelon", "Sorghum"],
        },
        "pests": {
            "long_rains": ["Cassava mosaic", "Coconut pests"],
            "short_rains": ["Fruit flies", "Bacterial wilt"],
            "dry": ["Whiteflies", "Red spider mites"],
        },
        "market_advice": "Coastal demand is strong for fresh vegetables during holiday months.",
    },
    "Machakos": {
        "conditions": "Semi-arid area with strong potential for drought-tolerant crops.",
        "crops": {
            "long_rains": ["Green grams", "Cowpeas", "Sorghum", "Pigeon peas"],
            "short_rains": ["Maize (short-cycle)", "Beans", "Onions", "Tomatoes"],
            "dry": ["Millet", "Sorghum", "Irrigated onion"],
        },
        "pests": {
            "long_rains": ["Quelea birds", "Armyworm"],
            "short_rains": ["Aphids", "Pod borers"],
            "dry": ["Mites", "Termites"],
        },
        "market_advice": "Pulse crops perform well in Nairobi and Mombasa wholesale chains.",
    },
    "Garissa": {
        "conditions": "Arid to semi-arid climate requiring water-smart and resilient crop choices.",
        "crops": {
            "long_rains": ["Sorghum", "Millet", "Cowpeas", "Sesame"],
            "short_rains": ["Green grams", "Cowpeas", "Watermelon", "Onions"],
            "dry": ["Drought beans", "Forage sorghum", "Irrigated onions"],
        },
        "pests": {
            "long_rains": ["Locust risk", "Stem borers"],
            "short_rains": ["Pod borers", "Leaf spots"],
            "dry": ["Mites", "Termites"],
        },
        "market_advice": "Ship pulses to Nairobi and Garissa municipal markets.",
    },
}

NATIONAL_PLANTING_ACTIVITIES = [
    {"region": "Nairobi", "crop": "Tomatoes", "activity": "Seedling transplanting", "bestWindow": "Oct-Nov"},
    {"region": "Kiambu", "crop": "Potatoes", "activity": "Ridging and seed planting", "bestWindow": "Mar-Apr"},
    {"region": "Nakuru", "crop": "Wheat", "activity": "Early planting with basal fertilizer", "bestWindow": "Mar-May"},
    {"region": "Uasin Gishu", "crop": "Maize", "activity": "Planting and top dressing", "bestWindow": "Apr-May"},
    {"region": "Meru", "crop": "Coffee", "activity": "Flowering nutrition and scouting", "bestWindow": "Mar-May"},
    {"region": "Kisumu", "crop": "Rice", "activity": "Nursery and paddy transplanting", "bestWindow": "Mar-Jun"},
    {"region": "Kakamega", "crop": "Sugarcane", "activity": "Set placement and weed control", "bestWindow": "Feb-May"},
    {"region": "Mombasa", "crop": "Cassava", "activity": "Stem cutting establishment", "bestWindow": "Apr-Jun"},
    {"region": "Machakos", "crop": "Green grams", "activity": "Direct seeding and thinning", "bestWindow": "Oct-Nov"},
    {"region": "Garissa", "crop": "Sorghum", "activity": "Dryland sowing", "bestWindow": "Oct-Dec"},
]

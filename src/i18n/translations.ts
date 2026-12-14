import type {
  CuisineRegion,
  FoodPreference,
  HealthRequirement,
  Language,
  MealSlot
} from '../types.ts';

export const PREFERENCE_LABELS: Record<FoodPreference, { en: string; hi: string; descEn: string; descHi: string }> = {
  healthy: {
    en: 'Healthy Meals',
    hi: 'स्वास्थ्यवर्धक भोजन',
    descEn: 'Balanced nutrition with lighter oil and whole ingredients',
    descHi: 'कम तेल और संतुलित पोषण वाला घर का भोजन'
  },
  homemade: {
    en: 'Normal Homemade',
    hi: 'साधारण घर का खाना',
    descEn: 'Everyday comforting Indian family recipes',
    descHi: 'रोज़मर्रा के स्वाद वाला अपना घरेलू खाना'
  },
  weight_gain: {
    en: 'Weight Gain',
    hi: 'वज़न बढ़ाने वाला',
    descEn: 'Wholesome, calorie- and protein-dense meals',
    descHi: 'ऊर्जा और प्रोटीन से भरपूर पौष्टिक भोजन'
  },
  weight_loss: {
    en: 'Weight Loss',
    hi: 'वज़न घटाने वाला',
    descEn: 'Light, fibre-rich, portion-conscious dishes',
    descHi: 'हल्का, फाइबर युक्त और कम कैलोरी वाला भोजन'
  },
  high_protein: {
    en: 'High-Protein',
    hi: 'हाई प्रोटीन',
    descEn: 'Rich in dal, paneer, sprouts, eggs, or chicken',
    descHi: 'दाल, पनीर, अंकुरित अनाज, अंडे या चिकन से भरपूर'
  },
  vegetarian: {
    en: 'Vegetarian',
    hi: 'शाकाहारी',
    descEn: 'Strictly plant & dairy-based dishes',
    descHi: 'केवल शाकाहारी व्यंजन'
  },
  non_vegetarian: {
    en: 'Non-Vegetarian',
    hi: 'मांसाहारी / अंडा',
    descEn: 'Includes homestyle egg and chicken recipes',
    descHi: 'घर के बने अंडे और चिकन की रेसिपी शामिल'
  },
  budget_friendly: {
    en: 'Budget-Friendly',
    hi: 'बजट के अनुकूल',
    descEn: 'Nutritious meals under ₹100 for 4 servings',
    descHi: '4 लोगों के लिए ₹100 से कम में स्वादिष्ट खाना'
  },
  quick: {
    en: 'Quick (15–30 min)',
    hi: 'जल्दी बनने वाला (15-30 मिनट)',
    descEn: 'Minimal prep for busy mornings and evenings',
    descHi: 'व्यस्त समय के लिए झटपट तैयार होने वाला खाना'
  },
  kids_friendly: {
    en: 'Kids-Friendly',
    hi: 'बच्चों की पसंद',
    descEn: 'Mild spice and tiffin-friendly family favourites',
    descHi: 'कम मिर्च और बच्चों के टिफिन के लिए उपयुक्त'
  },
  traditional: {
    en: 'Traditional Indian',
    hi: 'पारंपरिक भारतीय',
    descEn: 'Classic regional dishes passed down at home',
    descHi: 'पारंपरिक भारतीय स्वाद वाले व्यंजन'
  }
};

export const HEALTH_LABELS: Record<HealthRequirement, { en: string; hi: string; descEn: string; descHi: string }> = {
  diabetes_friendly: {
    en: 'Diabetes-Friendly',
    hi: 'डायबिटीज अनुकूल',
    descEn: 'Higher fibre, lentils, and balanced glycaemic load',
    descHi: 'अधिक फाइबर और दालों वाला संतुलित भोजन'
  },
  low_sodium: {
    en: 'Low-Sodium',
    hi: 'कम नमक वाला',
    descEn: 'Prepared with minimal added salt and fresh herbs',
    descHi: 'कम नमक और ताजे मसालों से तैयार'
  },
  heart_conscious: {
    en: 'Heart-Conscious',
    hi: 'हृदय के अनुकूल',
    descEn: 'Low saturated fat with whole grains and legumes',
    descHi: 'कम चिकनाई और साबुत अनाज व दालों से भरपूर'
  },
  high_protein: {
    en: 'High-Protein',
    hi: 'उच्च प्रोटीन',
    descEn: 'Supports daily protein intake for energy and recovery',
    descHi: 'दैनिक प्रोटीन की आवश्यकता के लिए उपयुक्त'
  },
  low_fat: {
    en: 'Low-Fat',
    hi: 'कम वसा (लो-फैट)',
    descEn: 'Steamed, roasted, or light-tadka preparations',
    descHi: 'भाप में पका या बहुत कम तेल वाला भोजन'
  },
  gluten_free: {
    en: 'Gluten-Free',
    hi: 'ग्लूटेन-फ्री',
    descEn: 'Excludes wheat flour; uses rice, millets, or besan',
    descHi: 'गेहूं के बिना चावल, दाल या बेसन से बने व्यंजन'
  },
  lactose_free: {
    en: 'Lactose-Free',
    hi: 'लैक्टोज़-फ्री (बिना दूध/पनीर)',
    descEn: 'Excludes milk, curd, paneer, and dairy ghee',
    descHi: 'दूध, दही, पनीर और घी के बिना व्यंजन'
  }
};

export const MEAL_SLOT_LABELS: Record<MealSlot, { en: string; hi: string }> = {
  breakfast: { en: 'Breakfast', hi: 'नाश्ता' },
  lunch: { en: 'Lunch', hi: 'दोपहर का खाना' },
  snacks: { en: 'Evening Snacks', hi: 'शाम का नाश्ता' },
  dinner: { en: 'Dinner', hi: 'रात का खाना' }
};

export const CUISINE_LIST: CuisineRegion[] = [
  'North Indian',
  'South Indian',
  'Gujarati',
  'Punjabi',
  'Maharashtrian'
];

export const DAY_LABELS: Record<string, { en: string; hi: string }> = {
  Monday: { en: 'Monday', hi: 'सोमवार' },
  Tuesday: { en: 'Tuesday', hi: 'मंगलवार' },
  Wednesday: { en: 'Wednesday', hi: 'बुधवार' },
  Thursday: { en: 'Thursday', hi: 'गुरुवार' },
  Friday: { en: 'Friday', hi: 'शुक्रवार' },
  Saturday: { en: 'Saturday', hi: 'शनिवार' },
  Sunday: { en: 'Sunday', hi: 'रविवार' }
};

export const COMMON_PANTRY_INGREDIENTS = [
  { key: 'Potato', en: 'Potato', hi: 'आलू' },
  { key: 'Onion', en: 'Onion', hi: 'प्याज' },
  { key: 'Tomato', en: 'Tomato', hi: 'टमाटर' },
  { key: 'Rice', en: 'Rice', hi: 'चावल' },
  { key: 'Wheat Flour', en: 'Wheat Flour', hi: 'गेहूं का आटा' },
  { key: 'Dal', en: 'Dal (Lentils)', hi: 'दाल' },
  { key: 'Paneer', en: 'Paneer', hi: 'पनीर' },
  { key: 'Eggs', en: 'Eggs', hi: 'अंडे' },
  { key: 'Chicken', en: 'Chicken', hi: 'चिकन' },
  { key: 'Curd', en: 'Curd (Yogurt)', hi: 'दही' },
  { key: 'Poha', en: 'Poha', hi: 'पोहा' },
  { key: 'Besan', en: 'Besan', hi: 'बेसन' },
  { key: 'Green Peas', en: 'Green Peas', hi: 'मटर' },
  { key: 'Spinach', en: 'Spinach (Palak)', hi: 'पालक' },
  { key: 'Peanuts', en: 'Peanuts', hi: 'मूंगफली' },
  { key: 'Oats', en: 'Oats', hi: 'ओट्स' }
];

export const UI_STRINGS: Record<Language, Record<string, string>> = {
  en: {
    brand: 'RasoiSathi',
    tagline: 'What Should I Cook Today?',
    heroQuestion: 'Aaj ghar mein kya banayein?',
    heroSub: 'Tell us what is in your kitchen, how much time you have, and who is eating—we will help you plan a warm, balanced meal in seconds.',
    surpriseMe: 'Surprise Me',
    dailyAssistantCta: 'Ask Daily Assistant',
    navDashboard: 'Home Dashboard',
    navAssistant: 'Daily Cooking Assistant',
    navIngredients: 'Ingredient Finder',
    navPreferences: 'Food Preferences',
    navHealth: 'Health-Based Meals',
    navWeekly: 'Weekly Meal Planner',
    navRecipes: 'All Recipes',
    navShopping: 'Shopping List',
    navFavourites: 'Favourites & History',
    navProfile: 'Family Profile',
    medicalDisclaimerTitle: 'Dietary Guidance Notice',
    medicalDisclaimerBody:
      'Health-based meal filters organize everyday home recipes by general nutritional characteristics (such as lower added salt, lower fat, or higher fibre). They are culinary preferences, not medical advice or treatment. Please consult a qualified doctor or registered dietitian for clinical conditions.',
    mins: 'min',
    servings: 'servings',
    cost: 'est.',
    cookToday: 'Cook This Today',
    cookedBadge: 'Logged to History',
    viewRecipe: 'View Recipe',
    saveFav: 'Save',
    savedFav: 'Saved',
    addMissingShop: 'Add Missing to Shopping List',
    addAllShop: 'Add Ingredients to List',
    missingLabel: 'Missing',
    readyToCook: 'All ingredients ready',
    speakIngredients: 'Speak Ingredients',
    listening: 'Listening...'
  },
  hi: {
    brand: 'रसोई साथी',
    tagline: 'आज घर में क्या बनाएं?',
    heroQuestion: 'आज घर में क्या बनाएं?',
    heroSub: 'हमें बताएं कि रसोई में क्या सामग्री है, कितना समय है और परिवार में कितने सदस्य हैं—कुछ ही सेकंड में संतुलित भोजन का सुझाव पाएं।',
    surpriseMe: 'सरप्राइज़ मील',
    dailyAssistantCta: 'दैनिक सहायक से पूछें',
    navDashboard: 'मुख्य डैशबोर्ड',
    navAssistant: 'दैनिक कुकिंग सहायक',
    navIngredients: 'सामग्री से खोजें',
    navPreferences: 'भोजन की पसंद',
    navHealth: 'स्वास्थ्य आधारित भोजन',
    navWeekly: 'साप्ताहिक मील प्लानर',
    navRecipes: 'सभी रेसिपी',
    navShopping: 'खरीदारी की सूची',
    navFavourites: 'पसंदीदा व इतिहास',
    navProfile: 'परिवार प्रोफ़ाइल',
    medicalDisclaimerTitle: 'आहार संबंधी सूचना',
    medicalDisclaimerBody:
      'स्वास्थ्य-आधारित फ़िल्टर केवल सामान्य पोषण गुणों (जैसे कम नमक, कम तेल या अधिक फाइबर) के अनुसार घरेलू रेसिपी को व्यवस्थित करते हैं। यह कोई चिकित्सीय सलाह या उपचार नहीं है। किसी भी स्वास्थ्य समस्या के लिए कृपया डॉक्टर या आहार विशेषज्ञ से परामर्श लें।',
    mins: 'मिनट',
    servings: 'लोगों के लिए',
    cost: 'अनुमानित',
    cookToday: 'आज यही बनाएं',
    cookedBadge: 'इतिहास में दर्ज',
    viewRecipe: 'पूरी विधि देखें',
    saveFav: 'पसंद जोड़ें',
    savedFav: 'पसंदीदा में है',
    addMissingShop: 'कम सामग्री लिस्ट में जोड़ें',
    addAllShop: 'सामग्री लिस्ट में जोड़ें',
    missingLabel: 'नहीं है',
    readyToCook: 'सभी सामग्री उपलब्ध',
    speakIngredients: 'बोलकर लिखें',
    listening: 'सुन रहे हैं...'
  }
};

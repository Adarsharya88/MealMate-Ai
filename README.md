# Smart Meal Planner – What Should I Cook Today? (RasoiSathi)

A full-stack, bilingual (English & हिन्दी) meal planning and daily cooking assistant designed to help mothers and families answer one everyday question: **"Aaj ghar mein kya banayein?"**

## Features
- **Home Dashboard**: Daily meal schedule, one-click **Surprise Me** picker, daily meal inspiration, and quick sub-25-minute dishes.
- **Mother's Daily Cooking Assistant**: 5-question guided planner (meal type, available time, family size, ingredients on hand, food style) generating 3–5 tailored suggestions.
- **Ingredient-Based Recipe Finder**: Tap Indian pantry staples or use **Voice Input** (Web Speech API) to find recipes with matched vs. missing ingredients, plus **Leftover Rescue Mode**.
- **Food Preferences & Regional Indian Cuisines**: Healthy, Normal Homemade, Weight Gain/Loss, High-Protein, Veg/Non-Veg, Budget-Friendly, Quick, Kids-Friendly, and North/South/Gujarati/Punjabi/Maharashtrian styles.
- **Health-Based Meal Filters**: Diabetes-friendly, Low-sodium, Heart-conscious, High-protein, Low-fat, Gluten-free, and Lactose-free filters with clear non-medical dietary disclaimers.
- **7-Day Weekly Meal Planner**: Auto-generates balanced Breakfast, Lunch, Evening Snacks, and Dinner schedules avoiding frequent repeats, with dish swapping and 1-click weekly shopping list export.
- **Recipe Details & Portion Scaler**: Scales ingredient quantities and estimated INR cost dynamically by family size (1–12), shows step-by-step instructions in English/Hindi, and estimated nutrition.
- **Smart Shopping List & Favourites/History**: Grouped by kitchen category with purchase checkoffs, saved favourites, and previously cooked meal tracking.

## Tech Stack
- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Lucide Icons
- **Backend**: Node.js + Express REST API (`server.ts`)
- **Database**: SQLite via built-in `node:sqlite` (`data/meal_planner.db`)
- **Recommendation Engine**: Rule-based conflict filtering, ingredient matching, portion scaling, and freshness scoring (`server/recommendationEngine.ts`)

## Running Locally
1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the full-stack development server (port 3000):
   ```bash
   npm run dev
   ```
3. Build for production:
   ```bash
   npm run build
   npm start
   ```

## Migrating SQLite to MySQL
All database queries are isolated in `server/db.ts`. To migrate from SQLite to MySQL, replace the `DatabaseSync` connection with `mysql2/promise` and use the same table schemas (`recipes`, `user_profile`, `favourites`, `cooking_history`, `weekly_plan`, `shopping_list`).

'use strict';

const MEALS = {
  breakfast: [
    { name: 'Oats with banana & peanut butter', kcal: 380, diet: 'veg', budget: 'low', portion: '60g oats + 1 banana + 1 tbsp peanut butter', protein: 12, carbs: 55, fat: 12 },
    { name: 'Greek yogurt parfait with berries', kcal: 320, diet: 'veg', budget: 'mid', portion: '200g Greek yogurt + 100g berries + 20g oats', protein: 22, carbs: 35, fat: 8 },
    { name: 'Avocado toast with poached egg', kcal: 420, diet: 'nonveg', budget: 'mid', portion: '2 whole-grain bread slices + 1 egg + ½ avocado', protein: 16, carbs: 38, fat: 23 },
    { name: 'Scrambled eggs & whole-grain toast', kcal: 400, diet: 'nonveg', budget: 'low', portion: '3 eggs + 2 bread slices', protein: 25, carbs: 32, fat: 18 },
    { name: 'Protein smoothie bowl', kcal: 450, diet: 'veg', budget: 'high', portion: '1 scoop protein + 1 banana + 40g oats + 200ml milk', protein: 32, carbs: 55, fat: 10 },
    { name: 'Veggie omelette with feta', kcal: 380, diet: 'nonveg', budget: 'mid', portion: '3 eggs + 50g vegetables + 30g feta', protein: 25, carbs: 12, fat: 25 },
    { name: 'Tofu scramble with spinach', kcal: 350, diet: 'veg', budget: 'mid', portion: '150g tofu + 50g spinach + 1 tsp oil', protein: 22, carbs: 12, fat: 23 },
    { name: 'Overnight chia pudding', kcal: 300, diet: 'veg', budget: 'low', portion: '30g chia seeds + 200ml milk', protein: 12, carbs: 28, fat: 15 },
    { name: 'Salmon bagel with cream cheese', kcal: 480, diet: 'nonveg', budget: 'high', portion: '1 bagel + 80g salmon + 20g cream cheese', protein: 28, carbs: 50, fat: 17 }
  ],

  lunch: [
    { name: 'Grilled chicken quinoa bowl', kcal: 560, diet: 'nonveg', budget: 'mid', portion: '150g chicken + 150g cooked quinoa + vegetables', protein: 48, carbs: 55, fat: 14 },
    { name: 'Chickpea & veggie wrap', kcal: 480, diet: 'veg', budget: 'low', portion: '1 large roti + 150g chickpeas + vegetables', protein: 18, carbs: 68, fat: 14 },
    { name: 'Turkey & avocado sandwich', kcal: 520, diet: 'nonveg', budget: 'mid', portion: '120g turkey + 2 bread slices + ½ avocado', protein: 38, carbs: 42, fat: 20 },
    { name: 'Lentil dal with brown rice', kcal: 500, diet: 'veg', budget: 'low', portion: '200g cooked dal + 180g cooked rice', protein: 20, carbs: 82, fat: 8 },
    { name: 'Salmon poke bowl', kcal: 620, diet: 'nonveg', budget: 'high', portion: '150g salmon + 180g rice + vegetables', protein: 38, carbs: 70, fat: 20 },
    { name: 'Paneer stir-fry with rice', kcal: 540, diet: 'veg', budget: 'mid', portion: '120g paneer + 150g cooked rice + vegetables', protein: 28, carbs: 55, fat: 22 },
    { name: 'Beef & broccoli with jasmine rice', kcal: 640, diet: 'nonveg', budget: 'high', portion: '150g beef + 150g rice + 100g broccoli', protein: 42, carbs: 68, fat: 20 },
    { name: 'Mediterranean falafel plate', kcal: 520, diet: 'veg', budget: 'mid', portion: '4 falafels + 100g hummus + salad', protein: 18, carbs: 58, fat: 24 },
    { name: 'Tuna salad with greens', kcal: 420, diet: 'nonveg', budget: 'low', portion: '120g tuna + 2 cups salad + 1 tbsp olive oil', protein: 35, carbs: 15, fat: 24 }
  ],

  dinner: [
    { name: 'Baked salmon with sweet potato', kcal: 580, diet: 'nonveg', budget: 'high', portion: '150g salmon + 200g sweet potato + vegetables', protein: 38, carbs: 48, fat: 24 },
    { name: 'Chicken stir-fry with veggies', kcal: 520, diet: 'nonveg', budget: 'mid', portion: '150g chicken + 200g vegetables + 150g rice', protein: 42, carbs: 48, fat: 14 },
    { name: 'Rajma with brown rice', kcal: 500, diet: 'veg', budget: 'low', portion: '200g cooked rajma + 180g cooked rice', protein: 20, carbs: 85, fat: 6 },
    { name: 'Tofu curry with basmati rice', kcal: 540, diet: 'veg', budget: 'mid', portion: '150g tofu + 180g cooked rice + curry', protein: 24, carbs: 65, fat: 20 },
    { name: 'Grilled shrimp pasta', kcal: 620, diet: 'nonveg', budget: 'high', portion: '150g shrimp + 200g cooked pasta + sauce', protein: 42, carbs: 75, fat: 14 },
    { name: 'Vegetable khichdi', kcal: 460, diet: 'veg', budget: 'low', portion: '100g rice + 60g moong dal (dry weights) + vegetables', protein: 18, carbs: 78, fat: 8 },
    { name: 'Turkey chili with beans', kcal: 540, diet: 'nonveg', budget: 'mid', portion: '150g turkey + 120g beans + tomato sauce', protein: 42, carbs: 48, fat: 16 },
    { name: 'Roasted veggie & halloumi bowl', kcal: 560, diet: 'veg', budget: 'high', portion: '100g halloumi + 200g roasted vegetables + 100g quinoa', protein: 25, carbs: 48, fat: 28 },
    { name: 'Egg fried rice with peas', kcal: 500, diet: 'nonveg', budget: 'low', portion: '200g cooked rice + 2 eggs + 50g peas', protein: 18, carbs: 68, fat: 16 }
  ],

  snacks: [
    { name: 'Handful of almonds', kcal: 170, diet: 'veg', budget: 'mid', portion: '28g almonds', protein: 6, carbs: 6, fat: 15 },
    { name: 'Apple with peanut butter', kcal: 220, diet: 'veg', budget: 'low', portion: '1 medium apple + 1 tbsp peanut butter', protein: 4, carbs: 30, fat: 10 },
    { name: 'Greek yogurt with honey', kcal: 180, diet: 'veg', budget: 'mid', portion: '150g Greek yogurt + 1 tsp honey', protein: 15, carbs: 20, fat: 3 },
    { name: 'Hard-boiled eggs (2)', kcal: 160, diet: 'nonveg', budget: 'low', portion: '2 large boiled eggs', protein: 13, carbs: 1, fat: 11 },
    { name: 'Protein shake', kcal: 200, diet: 'veg', budget: 'mid', portion: '1 scoop whey + water', protein: 25, carbs: 5, fat: 3 },
    { name: 'Hummus with carrot sticks', kcal: 190, diet: 'veg', budget: 'low', portion: '60g hummus + 100g carrots', protein: 5, carbs: 20, fat: 10 },
    { name: 'Cottage cheese with pineapple', kcal: 210, diet: 'veg', budget: 'mid', portion: '150g cottage cheese + 50g pineapple', protein: 18, carbs: 18, fat: 7 },
    { name: 'Beef jerky', kcal: 180, diet: 'nonveg', budget: 'high', portion: '40g beef jerky', protein: 25, carbs: 10, fat: 4 },
    { name: 'Dark chocolate square + walnuts', kcal: 220, diet: 'veg', budget: 'high', portion: '20g dark chocolate + 20g walnuts', protein: 4, carbs: 12, fat: 18 }
  ]
};
  const WORKOUTS = {
    cut: [
      'HIIT + Core',
      'Upper Body Strength',
      'Steady-State Cardio',
      'Lower Body Strength',
      'Full-Body Circuit',
      'Cardio + Mobility',
      'Active Recovery'
    ],
    maintain: [
      'Push Day (Chest/Shoulders/Triceps)',
      'Cardio 30–40 min',
      'Pull Day (Back/Biceps)',
      'Mobility + Core',
      'Leg Day',
      'Full-Body Conditioning',
      'Rest / Walk'
    ],
    bulk: [
      'Chest & Triceps',
      'Back & Biceps',
      'Legs (Quads focus)',
      'Shoulders & Core',
      'Legs (Hamstrings/Glutes)',
      'Arms & Accessories',
      'Rest / Light Cardio'
    ]
  };
document.addEventListener('DOMContentLoaded', () => {
  loadFitnessResults();
});

async function loadFitnessResults() {
  const message = document.getElementById('resultsMessage');

  try {
    if (message) {
      message.textContent = 'Loading your saved fitness results...';
    }
    const response = await fetch('/api/my-fitness-plan', {
      method: 'GET',
      headers: {
        'Accept': 'application/json'
      },
      credentials: 'same-origin'
    });
    const result = await response.json();

    if (response.status === 401) {
      window.location.href ='/login.html';
      return;
    }

    if (!response.ok) {
      throw new Error(
        result.message || 'Unable to load your fitness results.'
      );
    }

    const user = result.user;
    const plan = result.fitnessPlan;
 
    displayFitnessMetrics(plan);

    displayMacros(plan);
    displayProfile(user);

    renderCharts(plan);
    
    renderMeals(user);
    renderWorkoutPlan(user);

    renderCharts(plan);

    if (message) {
      message.textContent = 'Your saved fitness results are loaded.'
      message.style.color = '#22c55e';
    }

    console.log('Profile retrived from PostgreSQL:', user);
    console.log('Fitness plan retrived from PostgreSQL:', plan);
  } catch (error) {
    console.error('Error loading fitness results:', error);

    if(message) {
      message.textContent = error.message;
      message.style.color = '#ef4444';
    }
  }
}

function displayFitnessMetrics(plan) {
  setText('bmi', formatNumber(plan.bmi));
  setText('bmiClass', getBMIClass(Number(plan.bmi)));

  setText('bmr', formatNumber(plan.bmr));
  setText('tdee', formatNumber(plan.tdee));
  setText('target', formatNumber(plan.target_calories));
}

function displayMacros(plan) {
  setText('mProtein', `${plan.protein} g`);
  setText('mCarbs', `${plan.carbs} g`);
  setText('mFat', `${plan.fat} g`);
}

function displayProfile(user) {
  setText('profileAge', `${user.age} years`);
  setText('profileGender', user.gender);
  setText('profileHeight', `${user.height} cm`);
  setText('profileWeight', `${user.weight} kg`);
  setText('profileGoal', user.goal);
  setText('profileDiet', user.diet);
  setText('profileBudget', user.budget);
  setText('profileActivity', user.activity);
  setText('profileWorkoutDays', `${user.workout_days} days/week`);
}

function renderMeals(user) {
  const mealsPanel = document.getElementById('mealsPanel');


  console.log('User diet:', user.diet);
    console.log('User budget:', user.budget);
    console.log('Meals panel:', mealsPanel);
    console.log('Available meal categories:', Object.keys(MEALS));

  if (!mealsPanel) return;

  const diet = String(user.diet || '').toLowerCase();
  const budget = String(user.budget || 'high').toLowerCase();

  const isNonVeg =
    diet.includes('non') ||
    diet.includes('egg') ||
    diet === 'nonveg';

    const preferredDiet = isNonVeg ? 'nonveg' : 'veg';

    const budgetLevel = budget.includes('low') ? 1:
                        budget.includes('mid' ) || budget.includes('medium') ? 2 : 3;

function budgetRank(value) {
   if (value === 'low') return 1;
   if (value === 'mid') return 2;
   return 3;
}

function getMeals(category) {
  const filteredMeals = MEALS[category].filter(meal => 
    meal.diet === preferredDiet && 
    budgetRank(meal.budget) <= budgetLevel
  );
   
    console.log(category, 'filtered meals:', filteredMeals);

    return filteredMeals;
}


function showMeals(category) {
  const meals = getMeals(category);
  mealsPanel.innerHTML = '';

  if (meals.length === 0) {
    mealsPanel.textContent = 'No meals available for your preferences.';
    return;
  }

  meals.forEach(meal => {
    const mealCard = document.createElement('div');
    mealCard.className = 'meal-item card';

    mealCard.innerHTML = `
      <h4>${meal.name}</h4>

      <p class="meal-portion">
        <strong>Portion:</strong> ${meal.portion}
      </p>

      <div class="meal-calories">
        <strong>${meal.kcal} kcal</strong>
      </div>

      <div class="meal-macros">
        <div class="macro-item">
          <strong>${meal.protein}g</strong>
          <span>Protein</span>
        </div>

        <div class="macro-item">
          <strong>${meal.carbs}g</strong>
          <span>Carbs</span>
        </div>

        <div class="macro-item">
          <strong>${meal.fat}g</strong>
          <span>Fat</span>
        </div>
      </div>
    `;

    mealsPanel.appendChild(mealCard);
  });
}

showMeals('breakfast');

document.querySelectorAll('.tabs .tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tabs .tab').forEach(item => {
      item.classList.remove('active');
    });
    tab.classList.add('active');

    showMeals(tab.dataset.tab);
  })
})
}

function renderWorkoutPlan(user) {
  const workoutGrid = document.getElementById('workoutGrid');

  if (!workoutGrid) return;

  const goal = String(user.goal || '').toLowerCase().trim();

  console.log('User goal:', user.goal);

  let workoutGoal = 'maintain';

  if (
    goal.includes('bulk') ||
    goal.includes('gain') ||
    goal.includes('muscle') 
  ) {
    workoutGoal = 'bulk';
  } else if (
    goal.includes('cut') ||
    goal.includes('loss') ||
    goal.includes('weight loss')
  ) {
    workoutGoal ='cut';
  }


  const trainingDays = Number.parseInt(user.workout_days, 10);

  if (!Number.isInteger(trainingDays) || 
trainingDays < 1 ||
trainingDays > 7) {

  console.error('Invalid workout_days:', user.workout_days);
  workoutGrid.textContent =
  'Unable to generate workout plan. please check your selected number of days.';
return;
}



 console.log('WORKOUTS object:', WORKOUTS);
console.log('Available categories:', Object.keys(WORKOUTS));
console.log('Selected category:', workoutGoal);

  const weeklyWorkouts = WORKOUTS[workoutGoal];


    if (!Array.isArray(weeklyWorkouts)) {
        console.error('Workout category not found:', workoutGoal);
        workoutGrid.textContent = 'Unable to generate workout plan.';
        return;
    }

    const workoutTemplates = weeklyWorkouts.filter(workout => 
      !/rest|recovery/i.test(workout)
    );

    if (trainingDays === 7) {
      workoutTemplates.push('Light Cardio + Mobility');
    }

    const schedules ={
      1: [0],
      2: [0, 3],
      3: [0, 2, 4],
      4: [0, 2, 4, 6],
      5: [0, 1, 3, 4, 6],
      6: [0, 1, 2, 3, 4, 5],
      7: [0, 1, 2, 3, 4, 5, 6]
    };
    const trainingPositions = schedules[trainingDays];

  const days =
[
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday'
];

workoutGrid.innerHTML = '';

let workoutIndex = 0;

days.forEach((day, index) => {
  const workoutCard = document.createElement('div');

  workoutCard.className = 'workout-day card';

  const dayTitle =document.createElement('h4');
  dayTitle.textContent = day

  const workoutName = document.createElement('p');

  if (trainingPositions.includes(index)) {
    workoutName.textContent =
      workoutTemplates[workoutIndex++];

      workoutCard.classList.add('training-day');
  } else {
    workoutName.textContent ='Rest/Recovery';
  }


  workoutCard.append(dayTitle, workoutName);

  workoutGrid.appendChild(workoutCard);
});

 console.log('Workout goal:', workoutGoal);
    console.log('Selected training days:', trainingDays);
    console.log('Generated workouts:', workoutIndex);

}

function setText(elementId, value) {
  const element = document.getElementById(elementId);

  if(element) {
    element.textContent = value ?? '--';

  }
}

function formatNumber(value) {
  const number = Number(value);

  if(!Number.isFinite(number)) {
    return '--';

  }
  return number.toFixed(2);

} 

function getBMIClass(bmi) {
  if(!Number.isFinite(bmi)) return '--';

  if(bmi <18.5) return 'Underweight';
  if(bmi < 25) return 'Normal';
  if(bmi < 30) return 'Overweight';

  return 'Obese';
}

let macroChartInstance = null;
let calorieChartInstance = null;

function renderCharts(plan) {
  const protein = Number(plan.protein);
  const carbs = Number(plan.carbs);
  const fat = Number(plan.fat);

  const bmr = Number(plan.bmr);
  const tdee = Number(plan.tdee);
  const target = Number(plan.target_calories);

  if(![protein, carbs, fat, bmr, tdee, target].every(Number.isFinite)) {
    console.error('Invalid chart data:', plan);
    return;
  }

  const proteinCalories =protein * 4;
  const carbsCalories = carbs * 4;
  const fatCalories = fat * 9;

  const totalMacroCalories = proteinCalories + carbsCalories + fatCalories;

  if (totalMacroCalories <= 0) {
    console.error('Macro calories must be greater than zero.');
    return;
  }

  const proteinPercentage = 
        (proteinCalories / totalMacroCalories) * 100;
  
  const carbsPercentage =
        (carbsCalories / totalMacroCalories) * 100;
    
  const fatPercentage = 
        (fatCalories / totalMacroCalories) * 100;

    
  updateMacroBar('proteinBar', 'proteinPercent', proteinPercentage);
  updateMacroBar('carbsBar', 'carbsPercent', carbsPercentage);
  updateMacroBar('fatBar', 'fatPercent', fatPercentage);

  const macroCanvas = document.getElementById('macroChart');

  if (macroCanvas && typeof Chart !== 'undefined' ) {
      if (macroChartInstance) {
        macroChartInstance.destroy();
      }

      macroChartInstance = new Chart(macroCanvas, {
        type: 'doughnut',

        data: {
          labels: ['Protein', 'Carbs', 'Fat'],

          datasets: [{
            data: [
              proteinCalories,
              carbsCalories,
              fatCalories
            ],
            backgroundColor: [
                        '#0ea5e9',
                        '#22c55e',
                        '#f59e0b'
            ],
            borderWidth: 0
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: true,

          plugins: {
            legend: {
              position: 'bottom'
            },
            tooltip: {
              callbacks: {
                label: function(context) {
                  const percentage =
                  (context.raw / totalMacroCalories) * 100;

                  return `${context.label}: ${percentage.toFixed(1)}%`;
                }
              }
            }
          }
        }
      });
  }

  const calorieCanvas = document.getElementById('calorieChart');

  if (calorieCanvas && typeof Chart !== 'undefined') {
    if (calorieChartInstance) {
      calorieChartInstance.destroy();
    }

    calorieChartInstance = new Chart(calorieCanvas, {
      type: 'bar',

      data: {
        labels: ['BMR', 'TDEE', 'target Calories'],

        datasets: [{
          label: 'calories per day',
          data: [bmr, tdee, target],

          backgroundColor: [
                        '#0ea5e9',
                        '#22c55e',
                        '#a855f7'
          ],
          borderRadius: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,

        scales: {
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: 'calories (Kcal)'
            }
          }
        },
        plugins: {
          legend: {
            display: false
          }
        }
      }
    });
  }
}

function updateMacroBar(barId, labelId, percentage) {
  const bar = document.getElementById(barId);
  const label = document.getElementById(labelId);

  if (bar) {
    bar.style.width =`${percentage}%`;
  }

  if (label) {
    label.textContent = `${percentage.toFixed(1)}%`;
  }
}


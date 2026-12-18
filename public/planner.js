'use strict';


const plannerForm = document.getElementById('plannerForm');
const formMessage = document.getElementById('formMessage');

console.log('Planner form found:', plannerForm)
plannerForm.addEventListener('submit' , async (event) => {
  event.preventDefault()

  const data = {
    age: Number(document.getElementById('age').value),
    gender: document.getElementById('gender').value,
    height: Number(document.getElementById('height').value),
    weight: Number(document.getElementById('weight').value),
    activity: Number(document.getElementById('activity').value),
    goal: document.getElementById('goal').value,
    diet: document.getElementById('diet').value,
    budget: document.getElementById('budget').value,
    workoutDays: Number(document.getElementById('days').value)
  };

  const bmi = data.weight/Math.pow(data.height / 100, 2);

  const base = (10 * data.weight) +
               (6.25 * data.height) -
               (5 * data.age);

               const bmr = data.gender === 'male'
                  ? base + 5
                  : base - 161;

  const tdee = bmr * data.activity;

  let targetCalories = tdee;

  if (data.goal === 'cut') {
    targetCalories = tdee - 500;

  }
  else if (data.goal === 'bulk') {
    targetCalories = tdee + 350;

  }

  const macroMap = {
    cut: { protein: 0.40, carbs: 0.35, fat: 0.25 },
    maintain: { protein: 0.30, carbs: 0.45, fat: 0.25},
    bulk: { protein: 0.30, carbs: 0.50, fat: 0.20 }
  };

  const percentages = macroMap[data.goal];

  const macros = {
    protein: Math.round((targetCalories * percentages.protein) / 4),
    carbs: Math.round((targetCalories * percentages.carbs) / 4),
    fat: Math.round((targetCalories * percentages.fat) / 9),
  };

  const requestData = {
    ...data,
    bmi: Number(bmi.toFixed(2)),
    bmr: Number(bmr.toFixed(2)),
    tdee: Number(tdee.toFixed(2)),
    targetCalories: Number(targetCalories.toFixed(2)),
    protein: macros.protein,
    carbs: macros.carbs,
    fat: macros.fat
  };

  const submitButton = plannerForm.querySelector(
    'button[type="submit"]'
  );

  submitButton.disabled = true;
  submitButton.textContent = 'Saving your plan...';
  formMessage.textContent = 'Generating and saving your fitness plan...';

  try {
    const response = await fetch('/api/create-user-plan', {
      method: 'POST',
      headers: {
        'Content-type': 'application/json'
      },
      credentials: 'same-origin',
      body: JSON.stringify(requestData)
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'Unable to save your plan.');
    }

    console.log('Saved fitness profile:', result.user);
    console.log('Saved fitnes plan:', result.fitnessPlan);

    formMessage.textContent =
            'Your fitness profile and plan were saved successfully!';

        formMessage.style.color = '#22c55e';

        console.log('Calculated metrics:', requestData);

    } catch (error) {
        console.error('Planner error:', error);

        formMessage.textContent = error.message;
        formMessage.style.color = '#ef4444';

    } finally {
        submitButton.disabled = false;
        submitButton.textContent = 'Generate My Plan';
    }
});
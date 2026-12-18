'use strict';


const PLAN_KEY = 'fitfusion.plan.v1';

let foodLogs = [];

function getTargetCalories() {
  try {
    const savedPlan = JSON.parse(
      localStorage.getItem(PLAN_KEY)
    );

    const target = Number(savedPlan?.target);

    return Number.isFinite(target) && target > 0
         ? target
         : 0;

  } catch (error) {
    console.error('Unable to load saved fitness plan:', error);
    return 0;
  }
}

async function handleResponse(response) {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong.');
  }
  return data;
}

async function loadLog() {
  try {
    const response = await fetch('/api/food-logs', {
      method: 'GET',
      credentilas: 'same-origin'
    });

    const data = await handleResponse(response);
     
    console.log('API Response:', data);
    console.log('Food records:', data.foods);

    foodLogs =data.foods || [];

    renderTracker();


  } catch (error) {
    console.error('Unable to load food log:', error);
    alert(error.message);
  }
}


function escapeHtml(value) {
      return String(value).replace(/[&<>"']/g, (character) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[character]));
}

function renderTracker() {
 

  const consumed = foodLogs.reduce(
    (sum, item) => sum + Number(item.calories || 0),
    0
  );

  const target = getTargetCalories();

const remaining = Math.max(0, target - consumed);

const consumedElement = document.getElementById('consumed');
const targetElement = document.getElementById('trackerTarget');
const remainingElement = document.getElementById('remaining');
const progressBar = document.getElementById('progressBar');
const foodList = document.getElementById('foodList');

if(!consumedElement ||  !targetElement || 
   !remainingElement || !progressBar || !foodList
) {
  console.error('One or more tracker HTML elements are misssing.');
  return;
}

consumedElement.textContent = consumed;
targetElement.textContent = target || '-';
remainingElement.textContent = target ? remaining : '-';

const percentage = target
    ? Math.min(100, (consumed / target) * 100)
    : 0;
progressBar.style.width = percentage + '%';

if (foodLogs.length === 0) {
  foodList.innerHTML = `
    <li style="justify-content:center;color:var(--muted);">
                No items logged yet.
            </li>
  `;
  return;
}
  foodList.innerHTML = foodLogs.map((item) => `
        <li data-id="${escapeHtml(item.id)}">
            <span class="food-name">${escapeHtml(item.food_name)}</span>
            <span class="food-kcal">${Number(item.calories)} kcal</span>
            <button
                type="button"
                class="remove-btn"
                data-remove="${escapeHtml(item.id)}">
                Remove
            </button>
        </li>
    `).join('');
}

async function addFood(name, kcal) {

  name = String(name).trim();
  kcal = Number(kcal);

  if(
    !name || 
    !Number.isFinite(kcal) ||
    !Number.isFinite(kcal) ||
    kcal <= 0
  ) 
  {
    alert('Please enter a valid food name and calories. ');
    return false;
  }
  try {
    const response = await fetch('/api/food-logs', {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        'Content-type': 'application/json'
      },
      body: JSON.stringify({
        food_name: name,
        calories: kcal
      })
    });
    const data = await handleResponse(response);
    await loadLog();
    return true;
  } catch (error) {
    console.error('Unable to add food:', error);
    alert(error.message);
    return false;
  }
  
}

async function removeFood(id) {
  try {
    const response = await fetch(
      `/api/food-logs/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
        credentials: 'same-origin'
      }
    );
    await handleResponse(response);
    await loadLog();
  } catch (error) {
    console.error('Unable to remove food:', error);
    alert(error.message);
  }
}

async function clearLog() {
  if (foodLogs.length === 0) {
    return;
  }
  const confirmed = confirm(
    "Are you sure you want to clear today's food log?"
  );
  if(!confirmed) {
    return;
  }
  try {
    const response = await fetch('/api/food-logs', {
      method:'DELETE',
      credentials: 'same-origin'
    });
    await handleResponse(response);
    await loadLog();
  } catch (error) {
    console.error('Unable to clear food log:', error);
    aleret(error.message);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const trackerForm = document.getElementById('trackerForm');
  const foodName = document.getElementById('foodName');
  const foodKcal = document.getElementById('foodKcal');
  const foodList = document.getElementById('foodList');
  const clearTracker = document.getElementById('clearTracker');

  if (trackerForm) {
    trackerForm.addEventListener('submit', async (event) => {
      event.preventDefault();

      const name = foodName.value.trim();
      const kcal = foodKcal.value;

      const success = await addFood(name, kcal);
      if(success) {
        trackerForm.reset();
        foodName.focus();
      }
    });
  }

  if (foodList) {
    foodList.addEventListener('click', (event)=> {
      const removeButton = event.target.closest(
        'button[data-remove]'
      );

      if (!removeButton) return;
      const foodId = removeButton.getAttribute('data-remove');

      console.log('Removing food ID:', foodId);

      removeFood(foodId);
    });
  }

  if (clearTracker) {
    clearTracker.addEventListener('click', clearLog);
  }
  loadLog();
});
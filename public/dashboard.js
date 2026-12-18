console.log("Fitfusion dashboard loaded");

let calorieChart = null;
let workoutChart = null;
let weightChart = null;

document.addEventListener("DOMContentLoaded", () => {
  loadDashboard();
  loadDashboardCharts();

  const logoutButton = document.getElementById("logoutButton");

  if (logoutButton) {
    logoutButton.addEventListener("click", async () => {
      try {
        const response = await fetch("/api/auth/logout", {
          method: "POST",
          credentials: "same-origin"
        });
        
        if (!response.ok) {
          throw new Error("Logout failed");
        }
        window.location.href = "login.html";
      } catch (error) {
        console.error("logout error:", error);
        alert("could not log out. please try again.");
      }
    });
  }
});

async function fetchAPI(url) {
  const response = await fetch(url, {
    method: "GET",
    credentials: 'same-origin',
    headers: {
      "Accept": "application/json",
    }
  });

  const data = await response.json();

  if (response.status === 401) {
    window.location.href = "login.html";

    throw new Error("please login again.");

  }
  if (!response.ok) {
    throw new Error(data.message || "unable to fetch data.");

  }
  return data;
}

async function loadDashboard() {
  const message = document.getElementById("dashboardMessage");

  try {
    const accountData = await fetchAPI("/api/auth/me");

    const user = accountData.user;

    const fullName = user.fullName || "FitFusion user";

    document.getElementById("userName").textContent = fullName;
    document.getElementById("welcomeName").textContent = fullName.split(" ")[0];

    document.getElementById("userEmail").textContent = user.email;

    document.getElementById("userAvatar").textContent = fullName.charAt(0).toUpperCase();

    const planData = await fetchAPI("/api/my-fitness-plan");

    const profile = planData.user;
    const plan = planData.fitnessPlan;

    document.getElementById("currentWeight").textContent = Number(profile.weight).toFixed(1);

    document.getElementById("bmiValue").textContent =
     Number(plan.bmi).toFixed(2);
    document.getElementById("bmiClass").textContent = 
         getBMIClass(Number(plan.bmi));
    document.getElementById("calorieTarget").textContent = 
     Math.round(Number(plan.target_calories)).toLocaleString("en-IN");

    document.getElementById("proteinTarget").textContent = 
    Math.round(Number(plan.protein));
    document.getElementById("tdeeValue").textContent = 
    Math.round(Number(plan.tdee)).toLocaleString("en-IN") + "kcal";

    document.getElementById("fitnessGoal").textContent = 
    profile.workout_days + " days / week";


    const foodData = await fetchAPI("/api/food-logs");

    const consumed = Number(foodData.totalCalories) || 0;
    const target =  Number(plan.target_calories) || 0;

    document.getElementById("caloriesConsumed").textContent = 
    consumed.toLocaleString("en-IN");
    document.getElementById("caloriesGoal").textContent = 
    target.toLocaleString("en-In");

    const percentage = target > 0
          ? (consumed / target) * 100
          : 0;

    const progress = Math.min(percentage, 100);

    document.getElementById("calorieProgress").style.width = 
    progress + "%";

    const remaining =  target - consumed;

    document.getElementById("calorieMessage").textContent = 
    remaining > 0
        ? `${Math.round(remaining)} kcal remaining for today's target.`
        : `${Math.round(Math.abs(remaining))} kcal above today's target`;

  } catch (error) {
    console.error("Dashboard error:", error);

    if (message) {
      message.textContent = error.message;
    }
  }
}

function getBMIClass(bmi) {
  if (!Number.isFinite(bmi) || bmi <= 0) {
    return "Unavailabe";

  }

  if (bmi < 18.5) return "Underweight";
  if (bmi < 25) return "Normal";
  if (bmi < 30) return "Overweight";
}

function formatGOal(goal) {
  const  goals ={
    cut: "Fat Loss",
    maintain: "Maintenance",
    bulk: "muscle Gain"
  };

  return goals[goal] || goal;
}

async function loadDashboardCharts(){

  console.log("Chart.js status:", typeof window.Chart);

  if (typeof window.Chart === "undefined") {
    console.error("Chart.js is not loaded!");
    return;
  }
  try {
    const results = await Promise.allSettled([
      fetchAPI("/api/dashboard/weekly-calories"),
      fetchAPI("/api/dashboard/weekly-workouts"),
      fetchAPI("/api/dashboard/weight-progress")
    ]);

    if (results[0].status === "fulfilled") {
      createCalorieChart(results[0].value.weeklyCalories || []);
    } else {
      console.error("Calorie chart error:", results[0].reason);
    }

    if (results[1].status === "fulfilled") {
      createWorkoutChart(results[1].value.data || []);
    } else {
      console.error("Workout chart error:", results[1].reason);
    }

    if (results[2].status === "fulfilled") {
      createWeightChart(results[2].value.data || []);
    } else {
      console.error("Dashboard charts error:", error);
    }
  } catch (error) {
    console.error("Dashboard charts error:", error);
  }

  
}

function getDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() +1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getLastSevenDays(){
  const days =[];
  const today = new Date();

  for (let i=6; i >= 0; i--) {
    const date = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() - i
    );

    days.push({
      key: getDateKey(date),
      label: date.toLocaleDateString("en-In", {
           weekday: "short"
      })
    });
  }
  return days;
}

function getChartOptions(yAxisTitle) {
  return {
    responsive: true,
    maintainAspectRatio: false,

    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: "#0b1220",
        titleColor: "#ffffff",
         bodyColor: "#cbd5e1",
        borderColor: "#334155",
        borderWidth: 1
      }
    },
    scales: {
      x: {
        grid: {
          display: false
        },
        ticks: {
          color: "#94a3b8"
        }
      },
      y: {
        beginAtZero: true,
        grid: {
          color: "rgba(148, 163, 184, 0.12)"
        },
        ticks: {
          color: "#94a3b8",
          precision: 0
        },
        title: {
          display: true,
          text: yAxisTitle,
          color: "#94a3b8"
        }
      }
    }
  };
}

function createCalorieChart(data) {
  const canvas = document.getElementById("calorieChart");

  if (!canvas) {
    console.error("caloriechart canvas not found");
    return;
  }

  const days = getLastSevenDays();

  const calorieMap = {};

  data.forEach(item => {
    const dataKey = String(item.log_date).slice(0, 10);
    calorieMap[dataKey] = Number(item.total_calories) || 0;
  });

  const labels = days.map(day => day.label);

  const values = days.map(day =>
    calorieMap[day.key] || 0
  );

  if (calorieChart) {
    calorieChart.destroy();
  }

  calorieChart =new Chart(canvas, {
    type: "bar",

    data: {
      labels: labels,

      datasets: [{
        label: "Calories consumed",
        data: values,
        backgroundColor: "rgba(14, 165, 233, 0.75)",
        borderColor: "#0ea5e9",
        borderWidth: 1,
        borderRadius: 6,
        maxBarThickness: 42
      }]
    },

    options: getChartOptions("Calories (kcal)")
  });
}

function createWorkoutChart(data) {
  const canvas = document.getElementById("workoutChart");

  if(!canvas) {
    console.error("workoutChart canvas not found");
    return;
  }

  const days = getLastSevenDays(); 

  const workoutMap = {};

  data.forEach(item => {
    const dateKey = String(item.log_date).slice(0, 10);
    workoutMap[dateKey] = Number(item.total_workouts) || 0;
  });

  const labels = days.map(day => day.label);

  const values = days.map(day => 
    workoutMap[day.key] || 0
  );

  if (workoutChart) {
    workoutChart.destroy();
  }

  workoutChart = new Chart(canvas, {
    type: "bar",

    data: {
      labels: labels,
      datasets: [{
      label: "Completed workouts",
      data: values,
      backgroundColor: "rgba(34, 211, 238, 0.75)",
      borderColor:"#22d3ee",
      borderWidth: 1,
      borderRadius: 6,
      maxBarThickness: 42
      }]
    },

    options: getChartOptions("Workout completed")
  });
}

function createWeightChart(data) {
  const canvas = document.getElementById("weightChart");

  if (!canvas) {
    console.error("weightChart canvas not found");
    return;
  }

  const labels = data.map(item => {
    return new Date(item.recorded_at).toLocaleDateString(
      "en-In",
      {
        day: "2-digit",
        month: "short"
      }
    );
  });

  const values = data.map(item => Number(item.weight));

  if (weightChart) {
    weightChart.destroy();
  }

  weightChart = new Chart(canvas, {
    type: "line",

    data: {
      labels: labels,

      datasets: [{
      label: "Body weight",
      data: values,
      borderColor:"#22c55e",
      backgroundColor: "rgba(34, 197, 94, 0.12)",
      borderWidth: 3,
      pointRadius: 4,
      pointBackgroundColor: "#22c55e",
      pointBorderColor: "#ffffff",
      tension: 0.35,
      fill: true
      }]
    },

    options: {
      ...getChartOptions("weight (kg)"),

      scales: {
        ...getChartOptions("Weight (kg)").scales,
        y: {
          ...getChartOptions("weight (kg)").scales.y,
          beginAtZero: false
        }
      }
    }
  });
}
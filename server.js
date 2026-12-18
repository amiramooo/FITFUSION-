
require('dotenv').config();

if(!process.env.SESSION_SECRET) {
    throw new Error('SESSION_SECRET is missing from .env');
}

const express = require('express');

const path = require("path");
const bcrypt = require('bcrypt');
const session = require('express-session');
const pgSession = require('connect-pg-simple')(session);

const app = express();

const pool = require('./db');
const port = process.env.PORT || 8080;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//authenttiaction session configuration

app.use(session({
    store: new pgSession({
        pool: pool,
        tableName: 'session',
        createTableIfMissing: true,
        pruneSessionInterval: 60 * 15
    }),
    name: 'fitfusion.sid',
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 1000* 60* 60* 24
    }
}));


function requirePageLogin(req, res, next) {
    if(!req.session || !req.session.userId) {
        return res.redirect('/login.html');
    }
    next();
}


function requireLogin(req, res, next){
    if(!req.session || !req.session.userId) {
        return res.status(401).json({
            success: false,
            message: 'Please login first.'
        });

        
    }
    next();
}


// Test backend API
//app.get('/api/test', (req, res) => {
   // res.json({
    //    message: "FitFusion backend is working!"
    //});
//});


function validateProfileInput(req, res, next) {
    const body = req.body;

    if(!body || typeof body !== 'object' || Array.isArray(body)) {
        return res.status(400).json({
            message: 'Invalid request body.'
        });
    }
    const numericRules = {
        age: [13, 100],
        height: [50, 250],
        weight: [25, 300],
        activity: [1, 3],
        workoutDays: [0, 7],
    };

    for (const [field, [min, max]] of Object.entries(numericRules)) {
        const value = body[field];

        if(
            value === undefined ||
            value === null ||
            value === '' ||
            !Number.isFinite(Number(value))
        ) {
            return res.status(400).json({
                message: `Invalid ${field}.`
            });
        }
        const number = Number(value);

        if (number < min || number >max){
            return res.status(400).json({
                message: `${field} must be between ${min} and ${max}.`
            });
        }

        if (field === 'age' || field === 'workoutDays') {
            if(!Number.isInteger(number)) {
                return res.status(400).json({
                    message: `${field} must be a whole number.`
                });
            }
        }
        body[field] = number;
    }
    const textFields = ['gender', 'goal', 'diet', 'budget'];

    for (const field of textFields) {
        if(
            typeof body[field] !== 'string' ||
            !body[field].trim() ||
            body[field].trim().length > 100
                ) {
                    return res.status(400).json({
                        message: `Invalid ${field}.`
                    });
                }
                body[field] = body[field].trim();
        }
        next();
    }
    
function validateFitnessPlanInput(req, res, next) {
    const fields = [
        'bmi',
        'bmr',
        'tdee',
        'targetCalories',
        'protein',
        'carbs',
        'fat'
    ];

    for (const field of fields) {
        const value = req.body?.[field];

        if(
            value === undefined ||
            value === null ||
            value === '' ||
            !Number.isFinite(Number(value)) ||
            Number(value) < 0
        ) {
            return res.status(400).json({
                message: `Invalid ${field}.`
            });
        }
        req.body[field] = Number(value);
    }
    next();
}

app.get("/", requirePageLogin, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get(['/', '/index.html'], requirePageLogin, (req, res) => {
    res.sendFile(path.join(__dirname, 'public',  'index.html'));
});

app.use(express.static(path.join(__dirname, 'public'),{
    index: false
}));


app.get('/api/users',requireLogin, async (req, res) => {
    try {
       

        const result = await pool.query('SELECT * FROM users WHERE account_id = $1',
            [req.session.userId]
        );
        res.json(result.rows);
    }
    catch(error) {
        console.error('Error fetching users:', error);
        res.status(500).json({
            message: 'Database error'
        });
    }
});


app.get('/api/users/me', requireLogin, async (req, res) => {
    try {
        const accountId = req.session.userId;

        const result = await pool.query(
            `SELECT
                id,
                account_id,
                age,
                gender,
                height,
                weight,
                activity,
                goal,
                diet,
                budget,
                workout_days,
                created_at
            FROM users
            WHERE account_id = $1`,
            [accountId]
        );
        if (result.rows.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Fitness profile not found. please create your profile.'
            });
        }
        res.status(200).json({
            success: true,
            profile: result.rows[0]
        });

    } catch (error) {
        console.error('Error fetching profile :', error);

        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

app.get('/api/users/:id' , requireLogin , async (req , res) => {
    try{
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'Invalid user ID'
            });
        }

   const result = await pool.query(
    'SELECT * FROM users WHERE id = $1 AND ACCOUNT_id =$2',
    [id, req.session.userId]
   );

    if(result.rows.length === 0) {
        return res.status(404).json({
            message: " User not found"
        })
    }
    res.json(result.rows[0]);
} 
catch (error) {
    console.log('Error fetching user:', error);
    res.status(500).json({
        message: 'Database error'
    });
}
});

app.post('/api/users', requireLogin, validateProfileInput, async (req, res) => {
    try{
        
    const  {
    
        age,
        gender,
        height,
        weight,
        activity,
        goal,
        diet,
        budget,
        workoutDays 
    } = req.body;
    
    const result = await pool.query(
        `INSERT INTO users
        (account_id, age, gender, height, weight, activity, goal, diet, budget, workout_days)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
        RETURNING *`,
        [
            req.session.userId,
            age,
            gender,
            height,
            weight,
            activity,
            goal,
            diet,
            budget,
            workoutDays
        ]
    );

    res.status(201).json(result.rows[0]);
}
catch (error) {
    if(error.code === '23505') {
        return res.status(409).json({
            message: 'you already have a fitness profile'
        });
    }
   console.error('Error creating profile:', error);
res.status(500).json({ 
    message: 'Database error' 
});
}

});
 
app.get('/api/users/:id/full-plan', requireLogin, async (req, res) => {
    try {
        const id = Number(req.params.id);

        if(!Number.isInteger(id) || id<= 0) {
            return res.status(400).json({
                message: 'Invalid user ID'
            });
        }
        
        const result = await pool.query(
       `SELECT 
            u.id,
            u.age,
            u.gender,
            u.height,
            u.weight,
            u.activity,
            u.goal,
            u.diet,
            u.budget,
            u.workout_days,
            fp.id AS plan_id,
            fp.bmi,
            fp.bmr,
            fp.tdee,
            fp.target_calories,
            fp.protein,
            fp.carbs,
            fp.fat,
            fp.created_at AS plan_created_at
            
        from users u
        LEFT JOIN fitness_plans fp
        ON u.id = fp.user_id
        WHERE u.id =$1
        AND u.account_id = $2
        ORDER BY fp.created_at DESC
        LIMIT 1`,
        [id, req.session.userId]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'fitness profile or plan not found'
            });
        }
        res.json(result.rows[0]);
    }
    catch (error) {
        console.log('error fetching full plan:', error);

        res.status(500).json({
            message: 'Database error'
        });
    }
});
app.put('/api/users/me', requireLogin, validateProfileInput, async (req, res) => {
    try {
        const {
            age,
            gender,
            height,
            weight,
            activity,
            goal,
            diet,
            budget,
            workoutDays
        }= req.body;

        const accountId = req.session.userId;

        const result = await pool.query(
            `UPDATE users
            SET age = $1,
                gender= $2,
                height= $3,
                weight = $4,
                activity = $5,
                goal= $6,
                diet =$7,
                budget= $8,
                workout_days =$9
            WHERE account_id =$10
            RETURNING *`,
            [
                age,
                gender,
                height,
                weight,
                activity,
                goal,
                diet,
                budget,
                workoutDays,
                accountId
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Fitness profile not found.'
            });
        }
        res.status(200).json({
            success: true,
            profile: result.rows[0]
        });
    } catch (error) {
        console.error('Error upadting profile:', error);

        res.status(500).json({
            success: false,
            message: 'Database error'
        });
    }
});
  
app.put('/api/users/:id', requireLogin, validateProfileInput, async (req, res) => {
    try {

    const id = Number(req.params.id);

    if(!Number.isInteger(id) || id<= 0) {
        return res.status(400).json({
            message: 'Inavlid user ID'
        });
    }
    const {
    
        age,
        gender,
        height,
        weight,
        activity,
        goal,
        diet,
        budget,
        workoutDays
    } = req.body;

    const result = await pool.query(
        `UPDATE users
        SET age =$1,
            gender =$2,
            height =$3,
            weight = $4,
            activity =$5,
            goal =$6,
            diet =$7,
            budget =$8,
            workout_days =$9
            WHERE id =$10
            AND account_id = $11
            RETURNING *`,
            [
                age,
                gender,
                height,
                weight,
                activity,
                goal,
                diet,
                budget,
                workoutDays,
                id,
                req.session.userId

            ]
    );
    
    if(result.rows.length === 0) {
        return res.status(404).json({
            message: 'Fitness profile not found'
        });
    }

    res.json(result.rows[0]);
}
catch (error) {
    console.log('Error upadting user:', error);

    res.status(500).json({
        message: 'Database error'
    });
}
});
app.delete('/api/users/:id', requireLogin,  async (req, res) => {
    try{

    const id = Number(req.params.id);

    if(!Number.isInteger(id) || id<= 0) {
        return res.status(400).json({
            message: 'Invalid user ID'
        });
    }
    const result = await pool.query(
        'DELETE FROM users WHERE id =$1 AND account_id = $2 RETURNING id',
        [id, req.session.userId]
    );
    console.log("deletd rows:", result.rows);
    if(result.rows.length === 0) {
        return res.status(404).json({
            message:"Fitness profile not found"
        });
    }
   
    res.json({
        message: "fitness profile deleted successfully"
    });
}
catch (error) {
    console.error('Error deleting user:', error);

    res.status(500).json({
        message: 'Database error'
    });
}
});

app.post('/api/fitness-plans', requireLogin, validateFitnessPlanInput, async (req, res) => {
    try{
        const {
            userId,
            bmi,
            bmr,
            tdee,
            targetCalories,
            protein,
            carbs,
            fat
        } = req.body;
         const id = Number(userId);

         if(!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'Invalid fitness profile ID'
            });
         }
        console.log("running fitness plan INSERT...");
      

        const ownership = await pool.query(
            `SELECT id
            FROM users
            WHERE id =$1
              AND account_id = $2`,
              [id, req.session.userId]
        );

        if(ownership.rows.length === 0) {
            return res.status(404).json({
                message: 'Fitness profile not found'
            });
        }
        const result = await pool.query(
            `INSERT INTO fitness_plans
            (user_id, bmi, bmr, tdee, target_calories, protein, carbs, fat)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            RETURNING *`,
            [
                id,
                bmi,
                bmr,
                tdee,
                targetCalories,
                protein,
                carbs,
                fat
            ]
        );
        res.status(201).json(result.rows[0]);

    }
    catch (error) {
        console.error('Error creating fitness plan:', error);
        res.status(500).json({
            message: 'database error'
        });
    }
});

app.get('/api/fitness-plans/:userId', requireLogin, async (req, res) => {
    try {
        const userId = Number(req.params.userId);
        if(!Number.isInteger(userId) || userId <= 0) {
            return res.status(400).json({
                message: 'Invalid fitness profile ID'
            });
        }

        const result = await pool.query(
            `SELECT fp.*
            FROM fitness_plans fp
            JOIN users u ON u.id = fp.user_id
            WHERE fp.user_id = $1
            AND u.account_id = $2
            ORDER BY fp.created_at DESC`,
            [userId, req.session.userId]
        );
        if(result.rows.length === 0){
            return res.status(404).json({
                message: 'Fitness plan not found'
            });
        }
        res.json(result.rows);
    }
    catch (error) {
        console.error('error fetching fitness plan:', error);

        res.status(500).json({
           message: 'database error'
        })  
      }
});

app.get('/api/stats/goals', requireLogin, async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                goal,
                COUNT(*) AS total_users,
                ROUND(AVG(weight), 2) AS average_weight,
                ROUND(AVG(activity), 2) AS average_activity
            FROM users
            WHERE account_id = $1
            GROUP BY goal
            ORDER BY total_users DESC`,
            [req.session.userId]
        );

        res.json(result.rows);

    } catch (error) {
        console.error('Error fetching goal statistics:', error);

        res.status(500).json({
            message: 'Database error'
        });
    }
});

 
app.get('/api/stats/overview', requireLogin, async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
             count(*) AS total_users,
             ROUND(AVG(u.weight), 2) AS average_weight,
             MAX(u.weight) AS highest_weight,
             MIN(u.weight) AS lowest_weight,
             ROUND(AVG(latest.bmi), 2) AS average_bmi,
             ROUND(AVG(latest.target_calories), 2) AS average_target_calories
            FROM users u
            LEFT JOIN LATERAL (
                SELECT , bmi, target_calories
                FROM fitness_plans
                WHERE user_id = u.id
                ORDER BY created_at DESC
                LIMIT 1
        ) latest ON true
            WHERE u.account_id = $1`,
        [req.session.userId]
        );
             res.json(result.rows[0]);
    }
    catch (error) {
        console.error('Error fetching overview statistics:', error);

        res.status(500).json({
            message: 'database error'
        });
    }
});   

 app.post('/api/create-user-plan', requireLogin, validateProfileInput, validateFitnessPlanInput, async (req, res) => {
    let client;
    let transactionStarted = false;
    try {
        

        const {
            age,
            gender,
            height,
            weight,
            activity,
            goal,
            diet,
            budget,
            workoutDays,

            bmi,
            bmr,
            tdee,
            targetCalories,
            carbs,
            protein,
            fat
        } = req.body;


         client = await pool.connect();
         await client.query('BEGIN');
         transactionStarted = true;

        const userResult = await client.query(
            `INSERT INTO users
            (account_id, age, gender, height, weight, activity, goal, diet, budget, workout_days)
            VALUES ($1, $2, $3, $4, $5, $6,$7, $8, $9, $10)

            ON CONFLICT (account_id) WHERE account_id IS NOT NULL
            DO UPDATE SET
                 age = EXCLUDED.age,
                 gender = EXCLUDED.gender,
                 height = EXCLUDED.height,
                 weight = EXCLUDED.weight,
                 activity = EXCLUDED.activity,
                 goal = EXCLUDED.goal,
                 diet = EXCLUDED.diet,
                 budget = EXCLUDED.budget,
                 workout_days = EXCLUDED.workout_days

            RETURNING *`,
            [
                req.session.userId,
                age,
                gender,
                height,
                weight,
                activity,
                goal,
                diet,
                budget,
                workoutDays
            ]
        );

        const user = userResult.rows[0];

        const planResult = await client.query(
            `INSERT INTO fitness_plans
            (user_id, bmi, bmr, tdee, target_calories, protein, carbs, fat)
            VALUES ($1, $2, $3, $4, $5,$6, $7, $8)
            RETURNING *`,
            [
                user.id,
                bmi,
                bmr,
                tdee,
                targetCalories,
                protein,
                carbs,
                fat
            ]
        );

        await client.query('COMMIT');
        transactionStarted = false;
        res.status(201).json({
            message: 'Fitness profile and plan created successfully',
            user: user,
            fitnessPlan: planResult.rows[0]
        });
    }
    catch (error) {
        if(client && transactionStarted) {
            try {
                  await client.query('ROLLBACK');
                  transactionStarted =false;
            } catch (rollbackError) {
                console.error('Transaction roolback failed:', rollbackError)
            }
        }
       if(error.code === '23505') {
        return res.status(409).json({
            message: 'A fitness profile already exists for this account.'
        });
       }
        
        console.error('Error creating profile and fitness plan:', error);

        res.status(500).json({
            message:'could not create fitness profile and plan'
        });
    }
    finally {
        if (client) {
            client.release();
        }
        
    }
});



app.get('/api/my-fitness-plan', requireLogin, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
            row_to_json(u) AS "user",
            row_to_json(fp)  AS "fitnessPlan"
            FROM users u
            JOIN fitness_plans fp
            ON fp.user_id = u.id
            WHERE u.account_id =$1
            ORDER BY fp.created_at DESC, fp.id DESC
            LIMIT 1`,
            [req.session.userId]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'NO fitness plan found. please generate your plan first.'
            });
        }
        res.json({
            success: true,
            user: result.rows[0].user,
            fitnessPlan: result.rows[0].fitnessPlan
        });
    } catch (error) {
        console.error('Error fetching fitness plan:', error);

        res.status(500).json({
            message: "unable to fetch fitness plan."
        });
    }
});
 


 app.get('/api/stats/bmi', requireLogin, async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                u.id,
                u.goal,
                fp.bmi,
                CASE
                WHEN fp.bmi IS NULL THEN 'no plan'
                WHEN fp.bmi < 18.5 THEN 'underweight'
                WHEN fp.bmi < 25 THEN 'normal'
                WHEN fp.bmi < 30 THEN 'overweight'
                ELSE 'obese'
                END AS bmi_category
            FROM users u
            LEFT JOIN fitness_plans fp
            ON u.id = fp.user_id
            WHERE u.account_id =$1
            ORDER BY fp.bmi;
            `,[req.session.userId]
        );

            res.json(result.rows);
    }
    catch (error) {
        console.error('Error fetching BMI statistics:', error);

        res.status(500).json({
            message: 'Database error'
        });
    }
 });

 //register
 app.post('/api/auth/register', async (req, res) => {
    try {
        const { fullName, email, password } = req.body;

        if(
            typeof fullName !== 'string' ||
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !fullName.trim() ||
            !email.trim() ||
            password.length < 8 ||
            Buffer.byteLength(password, 'utf8') > 72
        ) {
            return res.status(400).json({
                message: 'Enter your name, a valid email, and a password of 8-72 bytes.'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            return res.status(400).json({
                message: 'Enter a valid email address.'
            });
        }

        const existing = await pool.query(
            'SELECT id FROM app_accounts WHERE email = $1',
            [normalizedEmail]
        );

        if(existing.rows.length > 0) {
            return res.status(409).json({
                message: 'An account with this email already exists. Please log in or use a different email address.'
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const result = await pool.query(
            `INSERT INTO public.app_accounts (full_name, email, password_hash)
            VALUES ($1, $2, $3)
            RETURNING id, full_name, email, created_at`,
            [fullName.trim(), normalizedEmail, passwordHash]
        );

        res.status(201).json({
            message: 'Registration successful. you can now log in.',
            user: result.rows[0]
        });
    }
    catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({
                message: ' An account with this email already exists.'
            });
        }

        console.error ("Registration error:", error);

        res.status(500).json({
            message: 'Could not register your account.'
        });
    }
 });

 //login
 app.post('/api/auth/login', async (req, res) => {
    try {
        const  { email, password } = req.body;

        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email.trim() ||
            !password ||
            Buffer.byteLength(password, 'utf8') > 72
        ) {
            return res.status(400).json({
                message: 'Enter your email and password.'
            });
        }

        const result = await pool.query(
            `SELECT id, full_name, email, password_hash
            FROM app_accounts
            WHERE email =$1`,
            [email.trim().toLowerCase()]
        );
        const account = result.rows[0];

        if(
            !account ||
            !(await bcrypt.compare(password, account.password_hash))
        ) {
            return res.status(401).json({
                message: 'Invalid email or password.'
            });
        }
        req.session.regenerate((error) => {
            if(error) {
                console.error('Session error:', error);
                return res.status(500).json({
                    message: 'Could not create your session. please try again.'
                });
            }
            req.session.userId = account.id;

            req.session.save((saveError) => {
                if (saveError) {
                    console.error('Session save error:', saveError);
                    return res.status(500).json({
                        message: 'Could not save your session. please try again.'
                    });
                }

            res.json({
                message: 'Login successful.',
                user: {
                    id: account.id,
                    fullName: account.full_name,
                    email: account.email
                }
            });
            });
        });
    } catch (error) {
        console.error('Login error:', error);

        res.status(500).json({
            message: 'Could not log in.'
        });
    }
 
 });

 app.get('/api/auth/me', async (req, res) => {
    if(!req.session || !req.session.userId) {
        return res.status(401).json({
            loggedIn: false,
            message: 'You are not logged in.'
        });
    }
    try {
        const result = await pool.query(
            `SELECT id, full_name, email
            FROM app_accounts
            WHERE id = $1`,
            [req.session.userId]
        );
        if(result.rows.length === 0) {
            return req.session.destroy((error) => {

                if (error) {
                    console.error('Session destroy error:', error);
                }

                res.clearCookie('fitfusion.sid', {
                    httpOnly: true,
                    secure:process.env.NODE_ENV === 'production',
                    sameSite:'lax',
                
                    path: '/'
                });

                res.status(401).json({
                    loggedIn: false,
                    message: 'Account not found.'
                });
            });
        }

        const account = result.rows[0];
        return res.json({ 
            loggedIn: true,
            user:{
                id: account.id,
                fullName: account.full_name,
                email: account.email    
                }
         });
    }
    catch (error) {
        console.error('session check error:', error);

        res.status(500).json({
            message: 'Could not verify your session.'
        });
    }
 });

 //logout
 app.post('/api/auth/logout', (req, res) => {

    if(!req.session) {
        res.clearCookie('fitfusion.sid', { path: '/'});
        return res.json({
            message: 'Logged out successfully.'
        });
    }

    req.session.destroy((error) => {
        if(error) {
            console.error('Logout error:', error);

            return res.status(500).json({
                message: 'could not log out.'
            });
        }

        res.clearCookie('fitfusion.sid', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/'
        });
        res.json({
            message: 'Logged out successfully.'
        });
    });
 });

async function getFitnessUserId(accountId) {
    const result = await pool.query(
        'SELECT id FROM users WHERE account_id = $1',
        [accountId]
    );

    return result.rows[0]?.id || null;
}

const todayFilter = `
logged_at >= (
date_trunc('day', NOW() AT TIME ZONE 'Asia/Kolkata')
AT TIME ZONE 'Asia/Kolkata'
)
AND logged_at < (
(date_trunc('day', NOW() AT TIME ZONE 'Asia/Kolkata')
+INTERVAL '1 day')
AT TIME ZONE 'Asia/Kolkata'
)
`;

app.post('/api/food-logs', requireLogin, async (req, res) => {
    try {
        const { food_name, calories} = req.body;

        const name = typeof food_name === 'string'
        ? food_name.trim()
        : '';

        const kcal = Number(calories);

        if(
            !name || 
            name.length > 150 ||
            calories === '' ||
            calories === null ||
            calories === undefined ||
            !Number.isFinite(kcal) ||
            kcal <= 0
        ) {
        return res.status(400).json({
            success: false,
            message: "please provide a valid food name and calories."
        });
        }

        const userId = await getFitnessUserId(req.session.userId);

        if (!userId) {
            return res.status(404).json({
                success: false,
                message: 'Fitness profile not found'
            });
        }

        const result = await pool.query(
            `INSERT INTO food_logs
            (user_id, food_name, calories)
            VALUES ($1, $2, $3)
            RETURNING *`,
            [userId, name, kcal]

        );
        res.status(201).json({
            success: true,
            message: 'FOOD added successfully.',
            food: result.rows[0]
        });
    } catch (error) {
        console.error('Error adding food:', error);

        res.status(500).json({
            success: false,
            message: 'Unable to add food.'
        });
    }
});

app.get('/api/food-logs', requireLogin, async (req, res) => {
    try {
        const userId = await getFitnessUserId(req.session.userId);
     
         if (!userId) {
            return res.status(404).json({
                success: false,
                message: 'Fitness profile not found.'
            });
         }

         const result = await pool.query(
            `SELECT id, food_name, calories, logged_at
            FROM food_logs
            WHERE user_id =$1
            AND ${todayFilter}
            ORDER BY logged_at DESC`,
            [userId]
         );

         const consumed = result.rows.reduce(
            (sum, item) => sum + Number(item.calories),
            0
         );
         res.json({
            success: true,
            foods: result.rows,
            totalCalories: consumed
         });
    } catch (error) {
        console.error('Error fetching food logs:', error);

        res.status(500).json({
            success: false,
            message: 'Unable to fetch food logs.'
        });
    }
});

app.delete('/api/food-logs/:id', requireLogin, async (req, res) => {
    try {
        const foodId = Number(req.params.id);

        if(!Number.isSafeInteger(foodId) || foodId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid food ID.'
            });
        }
        const userId = await getFitnessUserId(req.session.userId);

        if(!userId) {
            return res.status(404).json({
                success: false,
                message: 'Fitness profile not found.'
            });
        }
        const result = await pool.query(
            `DELETE FROM food_logs
            WHERE id =$1 AND user_id =$2
            RETURNING id`,
            [foodId, userId]
        );
        if (result.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: 'Food entry not found.'
            });
        }
        res.json({
            success: true,
            message: 'Food removed successfully.'
        });
    } catch (error) {
        console.error('Error deleting food:', error);
        
        res.status(500).json({
            success: false,
            message: 'Unable to delete food.'
        });
    }
});


app.delete('/api/food-logs', requireLogin, async (req, res) => {
    try {
        const userId = await getFitnessUserId(req.session.userId);

        if (!userId) {
            return res.status(404).json({
                success: false,
                message: 'Fitness profile not found.'
            });
        }

        const result = await pool.query(
            `DELETE FROM food_logs
             WHERE user_id = $1
             AND ${todayFilter}`,
            [userId]
        );

        res.json({
            success: true,
            message: 'Today’s food log cleared successfully.',
            deletedCount: result.rowCount
        });

    } catch (error) {
        console.error('Error clearing food log:', error);

        res.status(500).json({
            success: false,
            message: 'Unable to clear food log.'
        });
    }
});

app.get('/api/test-route', (req, res) => {
    res.json({
        success: true,
        message: 'Express API is working!'
    });
});

app.get('/api/dashboard/weekly-calories', requireLogin, async (req, res) => {
    try {
        const userId = await getFitnessUserId(req.session.userId);

        if (!userId) {
            return res.status(404).json({
                success: false,
                message: 'Fitness profile not found.'
            });
        }

        const result = await pool.query(
            `SELECT
         (logged_at AT TIME ZONE 'Asia/Kolkata')::date AS log_date,
         SUM(calories) AS total_calories
       FROM food_logs
       WHERE user_id = $1
         AND (logged_at AT TIME ZONE 'Asia/Kolkata')::date
             BETWEEN
               ((NOW() AT TIME ZONE 'Asia/Kolkata')::date - 6)
               AND
               (NOW() AT TIME ZONE 'Asia/Kolkata')::date
       GROUP BY (logged_at AT TIME ZONE 'Asia/Kolkata')::date
       ORDER BY log_date ASC`,
                 [userId]
        );

        res.json({
            success: true,
            weeklyCalories: result.rows
        });

    } catch (error) {
        console.error('Weekly calorie error:', error);

        res.status(500).json({
            success: false,
            message: 'Unable to fetch weekly calorie data.'
        });
    }
});

app.get('/api/dashboard/weekly-workouts', requireLogin, async (req, res) => {
    try {
        const userId = await getFitnessUserId(req.session.userId);

        const result = await pool.query(
            `SELECT 
            (completed_at AT TIME ZONE 'Asia/Kolkata')::date AS log_date,
            COUNT(*) AS total_workouts
            FROM workout_logs
            WHERE user_id = $1
            AND (completed_at AT TIME ZONE 'Asia/Kolkata')::date
                BETWEEN 
                ((now() AT TIME ZONE 'Asia/Kolkata')::date - 6)
                AND
                (NOW() AT TIME ZONE 'Asia/Kolkata')::date
            GROUP BY (completed_at AT TIME ZONE 'Asia/Kolkata')::date
            ORDER BY log_date ASC`,
            [userId]
        );

        res.json({
            success: true,
            data: result.rows
        });
    } catch (error) {
        console.error('Weekly workout error:', error);
        res.status(500).json({
            success: false,
            message: 'Unable to fetch weekly workourt data.'
        });
    }
});

app.post('/api/workout-logs', requireLogin, async (req, res) => {
    try {
        const workoutName = req.body.workout_name?.trim();

        if (!workoutName) {
            return res.status(400).json({
                success: false,

                message: 'Please eneter a workout name.'
            });
        }

        if (workoutName.length > 150) {
            return res.status(400).json({
                success: false,
                message: 'Workout name cannot exceed 150 charachters.'
            });
        }

        const userId = await getFitnessUserId(req.session.userId);

        const result = await pool.query(
            `INSERT INTO workout_logs (user_id, workout_name)
            VALUES ($!, $2)
            RETURNING id, workout_name, completed_at`,
            [userId, workoutName]
        );

        res.status(201).json({
            success: true,
            message: 'Workout Saved Successfully!',
            workout: result.rows[0]
        });
    } catch (error) {
        console.error('Workout logging error:', error);
    }
})

app.get('/api/dashboard/weight-progress', requireLogin, async (req, res) => {
    try {
        const userId = await getFitnessUserId(req.session.userId);

        const result = await pool.query(
            `SELECT 
              weight,
              recorded_at
            FROM weight_logs
            WHERE user_id = $1
            ORDER BY recorded_at DESC
            LIMIT 30`,
            [userId]
        );

        res.json({
            success: true,
            data: result.rows.reverse()
        });
    }
    catch (error) {
        console.error('Weight progress error:', error);
        res.status(500).json({
            success: false,
            message: 'Unable to fetch weight progress.'
        });
    }
});

app.listen(port, () => {
    console.log(`FITFUSION is  running on http://localhost:${port}`);
});
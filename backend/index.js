import { Client } from 'pg';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import passport from 'passport';
import session from 'express-session';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { OIDCStrategy } from "passport-azure-ad";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(session({
  secret:'secretkey',
  resave: false,
  saveUninitialized: false
}));

app.use(passport.initialize());
app.use(passport.session());

const client = new Client({
  host: process.env.PG_HOST,
  port: process.env.PG_PORT || 5432,
  user: process.env.PG_USER,
  password: process.env.PG_PASSWORD,
  database: process.env.PG_DATABASE,
});

client.connect()
  .then(() => console.log("Connected to PostgreSQL"))
  .catch(error => console.error("DB connection error:", error));

 // Google auth part 
passport.serializeUser((user, done) => done(null, user.email));
passport.deserializeUser(async (email, done) => {
  try {
    const result = await client.query('SELECT name, email, age, phone FROM users WHERE email = $1', [email]);
    done(null, result.rows[0]);
  } catch (err) {
    done(err, null);
  }
});

// Login with Google
passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: "http://localhost:3000/google/callback"
}, async (accessToken, refreshToken, profile, done) => {
  try {
    const email = profile.emails[0].value;
    const name = profile.displayName;

    const result = await client.query('SELECT * FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0) {
      await client.query(
        'INSERT INTO users (name, email, password) VALUES ($1, $2, $3)',
        [name, email, null]
      );
    }

    done(null, { email, name });
  } catch (err) {
    done(err, null);
  }
}));

// Login with Microsoft
passport.use(new OIDCStrategy({
  identityMetadata: `https://login.microsoftonline.com/${process.env.AZURE_TENANT_ID}/v2.0/.well-known/openid-configuration`,
  clientID: process.env.AZURE_CLIENT_ID,
  clientSecret: process.env.AZURE_CLIENT_SECRET,
  responseType: 'code',
  responseMode: 'query',
  redirectUrl: 'http://localhost:3000/microsoft/callback',
  allowHttpForRedirectUrl: true,
  scope: ['profile', 'email', 'openid']
}, async (iss, sub, profile, accessToken, refreshToken, done) => {
  try {
    const email = profile._json.preferred_username || profile._json.email;
    const name = profile.displayName || profile._json.name;

    const result = await client.query('SELECT * FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0) {
      await client.query(
        'INSERT INTO users (name, email, password) VALUES ($1, $2, $3)',
        [name, email, null]
      );
    }

    done(null, { email, name });
  } catch (err) {
    done(err, null);
  }
}));

// Routes
app.post('/signup', async (req, res) => {
  const { name, email, age, phone, password } = req.body;
  try {
    const existing = await client.query('SELECT * FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      return res.status(400).json({ error: 'User already exists' });
    }

    const hashed = await bcrypt.hash(password, 10);

    await client.query(
      'INSERT INTO users (name, email, age, phone, password) VALUES ($1, $2, $3, $4, $5)',
      [name, email, age, phone, hashed]
    );

    res.json({ message: 'User registered successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Signup failed' });
  }
});

app.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const result = await client.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];

    if (!user) return res.status(400).json({ error: 'User not found' });

    if (!user.password) return res.status(400).json({ error: 'Use Google or Microsoft login for this account' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: 'Invalid password' });

    res.json({
      message: 'Login successful',
      user: {
        name: user.name,
        email: user.email,
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Login failed' });
  }
});

app.get('/profile', async (req, res) => {
  try {
    const { email } = req.query;
    if (!email) return res.status(400).json({ error: "Email required" });

    const query = 'SELECT name, email, age, phone FROM users WHERE email = $1';
    const response = await client.query(query, [email]);

    if (response.rows.length === 0)
      return res.status(404).json({ error: "User not found" });

    res.json(response.rows[0]);
  } catch (error) {
    console.error("Error Fetching Data ", error);
    res.status(500).json({ error: "Error fetching data" });
  }
});


app.get('/auth/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

// Google callback
app.get('/google/callback',
  passport.authenticate('google', { failureRedirect: 'http://localhost:5173/signup' }),
  (req, res) => {
    res.redirect(`http://localhost:5173/dashboard?email=${req.user.email}`);
  }
);

// Microsoft callback
app.get('/microsoft/callback',
  passport.authenticate('azuread-openidconnect', { failureRedirect: 'http://localhost:5173/signup' }),
  (req, res) => {
    res.redirect(`http://localhost:5173/dashboard?email=${req.user.email}`);
  }
);


app.listen(3000, () => console.log('Server running on http://localhost:3000'));

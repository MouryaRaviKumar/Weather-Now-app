require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const User = require('./models/User');
const Favorite = require('./models/Favorite');
const { protect } = require('./middleware/authMiddleware');
const app = express();
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash"});

// --- Middleware ---
app.use(cors());
app.use(express.json());

// --- API Routes ---

// -- Public Weather Routes --
app.get('/api/weather/:city', async (req, res) => {
  try {
    const { city } = req.params;
    const apiKey = process.env.OPENWEATHER_API_KEY;
    const apiUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;
    const response = await axios.get(apiUrl);
    res.json(response.data);
  } catch (error) {
    console.error("Error fetching weather data:", error.message);
    res.status(error.response?.status || 500).json({ 
      message: error.response?.data?.message || "Failed to fetch weather data" 
    });
  }
});

app.post('/api/weather/coordinates', async (req, res) => {
    try {
      const { latitude, longitude } = req.body;
      const apiKey = process.env.OPENWEATHER_API_KEY;
      const apiUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${apiKey}&units=metric`;
      const response = await axios.get(apiUrl);
      res.json(response.data);
    } catch (error) {
      console.error("Error fetching weather by coordinates:", error.message);
      res.status(500).json({ message: "Failed to fetch weather data by coordinates" });
    }
});

// -- Protected AI Forecast Route --
app.get('/api/forecast/:city', protect, async (req, res) => {
    const { city } = req.params;
    try {
        const prompt = `
          Provide a 5-day weather forecast for ${city}, starting with today.
          Respond with ONLY a JSON object in the following format. Do not include any other text, explanations, or markdown formatting.
          The JSON object should have a single key "forecast" which is an array of 5 objects.
          Each object in the array should represent a day and have these exact keys: "day" (e.g., "Today", "Tomorrow", "Monday"), "temp_max" (number), "temp_min" (number), and "description" (a short string like "Sunny with clouds").
          The first object must be for "Today". The second for "Tomorrow".
        `;
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        const cleanedJsonString = text.replace(/```json|```/g, '').trim();
        const forecastData = JSON.parse(cleanedJsonString);
        res.json(forecastData);
    } catch (error) {
        console.error('Error fetching AI forecast:', error);
        res.status(500).json({ message: 'Failed to fetch AI-powered forecast' });
    }
});

// -- Authentication Routes --
app.post('/api/auth/register', async (req, res) => {
    const { email, password } = req.body;

    // Password Validation Logic
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(password)) {
      return res.status(400).json({ 
        message: 'Password does not meet requirements. It must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character.' 
      });
    }
    try {
      let user = await User.findOne({ email });
      if (user) {
        return res.status(400).json({ message: 'User already exists' });
      }
        user = new User({ email, password });
        await user.save();
        res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
        console.error('Error during registration:', error.message);
        res.status(500).json({ message: 'Server error' });
    }
});

app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }
        const payload = { userId: user._id };
        const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });
        res.json({ token });
    } catch (error) {
        console.error('Error during login:', error.message);
        res.status(500).json({ message: 'Server error' });
    }
});

// -- Favorites API Routes --
app.get('/api/favorites', protect, async (req, res) => {
    try {
        const favorites = await Favorite.find({ user: req.userId });
        res.json(favorites);
    } catch (error) {
        console.error('Error fetching favorites:', error.message);
        res.status(500).json({ message: 'Server error' });
    }
});

app.post('/api/favorites', protect, async (req, res) => {
    const { city } = req.body;
    try {
        const newFavorite = new Favorite({ city: city.toLowerCase(), user: req.userId });
        await newFavorite.save();
        res.status(201).json(newFavorite);
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ message: 'City is already in favorites' });
        }
        console.error('Error adding favorite:', error.message);
        res.status(500).json({ message: 'Server error' });
    }
});

app.delete('/api/favorites/:id', protect, async (req, res) => {
    try {
        const favorite = await Favorite.findById(req.params.id);
        if (!favorite) {
            return res.status(404).json({ message: 'Favorite not found' });
        }
        if (favorite.user.toString() !== req.userId) {
            return res.status(401).json({ message: 'Not authorized' });
        }
        await favorite.deleteOne();
        res.json({ message: 'Favorite removed' });
    } catch (error) {
        console.error('Error deleting favorite:', error.message);
        res.status(500).json({ message: 'Server error' });
    }
});

// -- Search History API Routes --
app.get('/api/history', protect, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('searchHistory');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user.searchHistory);
  } catch (error) {
    console.error('Error fetching history:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/history', protect, async (req, res) => {
  const { city } = req.body;
  if (!city) {
    return res.status(400).json({ message: 'City is required' });
  }
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    const lowerCaseCity = city.toLowerCase();
    const filteredHistory = user.searchHistory.filter(c => c !== lowerCaseCity);
    const newHistory = [lowerCaseCity, ...filteredHistory].slice(0, 5);
    user.searchHistory = newHistory;
    await user.save();
    res.status(200).json(user.searchHistory);
  } catch (error) {
    console.error('Error updating history:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

app.delete('/api/history', protect, async (req, res) => {
    const { city } = req.body;
    if (!city) {
      return res.status(400).json({ message: 'City is required' });
    }
  
    try {
      const user = await User.findById(req.userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
  
      const lowerCaseCity = city.toLowerCase();
      const newHistory = user.searchHistory.filter(c => c !== lowerCaseCity);
  
      if (newHistory.length === user.searchHistory.length) {
          return res.status(404).json({ message: 'City not found in history' });
      }
  
      user.searchHistory = newHistory;
      await user.save();
  
      res.status(200).json(user.searchHistory);
    } catch (error) {
      console.error('Error deleting from history:', error.message);
      res.status(500).json({ message: 'Server error' });
    }
});


// --- Database Connection & Server Start ---
const PORT = process.env.PORT || 8080;

mongoose.connect(process.env.MONGO_URI).then(() => {
    console.log('MongoDB connected successfully.');
    app.listen(PORT, () => {
        console.log(`Server is running on http://localhost:${PORT}`);
    });
}).catch(error => {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
});

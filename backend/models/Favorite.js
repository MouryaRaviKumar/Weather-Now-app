const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const favoriteSchema = new Schema({
  city: {
    type: String,
    required: true,
    trim: true,
    lowercase: true
  },
  user: {
    type: Schema.Types.ObjectId, 
    ref: 'User', 
    required: true
  }
});

favoriteSchema.index({ user: 1, city: 1 }, { unique: true });

const Favorite = mongoose.model('Favorite', favoriteSchema);

module.exports = Favorite;
import mongoose from 'mongoose';
import { websiteRegex } from '../utils/regex.js';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    minlength: 2,
    maxlength: 30,
    default: 'Jacques Cousteau',
  },
  about: {
    type: String,
    required: true,
    minlength: 2,
    maxlength: 30,
    default: 'Explorador',
  },
  avatar: {
    type: String,
    required: true,
    default:
      'https://practicum-content.s3.us-west-1.amazonaws.com/web-lat/avatar.jpg',
    validate: {
      validator: (value: string) => websiteRegex.test(value),
      message: 'Debe ser una dirección web valida',
    },
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
    select: false,
  },
});

const User = mongoose.model('User', userSchema);

export default User;

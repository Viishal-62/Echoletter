import mongoose, { Schema } from "mongoose";
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

const userSchema = new Schema({
  email: {
    type: String,
    unique: true,
    required: true,
  },
  name: {
    type: String,
    trim: true,
    required: true,
  },

  password: {
    type: String,
    select: false,
    required: true,
  },

  userPrefId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'UserPref'
  }
});

userSchema.pre("save", async function (next) {
  if (this.isModified("password")) {
    this.password = await bcrypt.hash(this.password, 10);
  }
  next();
});

userSchema.methods.comparePassword = async function (password) {
  return await bcrypt.compare(password, this.password);
};

userSchema.methods.generateToken = function () {
  return jwt.sign(
    { id: this._id, email: this.email, name: this.name },
    process.env.JWT_SECRET,
    {
      expiresIn: "5d",
    }
  );
};

const User = mongoose.models.User ||  mongoose.model('User', userSchema)
export default User;

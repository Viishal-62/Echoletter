import User from "../models/userModel.js";

export const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Please provide name, email, and password.",
        success: false,
      });
    }

    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({
        message: "User with this email already exists.",
        success: false,
      });
    }

    user = await User.create({
      name,
      email,
      password,
    });

    const token = user.generateToken();
    const options = {
      expires: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production', 
      sameSite: 'strict',
    };
    user.password = undefined;

    res.status(201).cookie("token", token, options).json({
      success: true,
      user, //only for testing 
      message: "User signed up successfully.",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
      success: false,
    });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log(email, password);

    if (!email || !password) {
      return res.status(400).json({
        message: "Please provide email and password.",
        success: false,
      });
    }

    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password.",
        success: false,
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password.",
        success: false,
      });
    }

    const token = user.generateToken();
    const options = {
      expires: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
    };

    // Avoid sending password back in the response
    user.password = undefined;

    res.status(200).cookie("token", token, options).json({
      success: true,
      user,
      message: "User logged in successfully.",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
      success: false,
    });
  }
};


export const logout = async (req, res) => {
  try {
    const options = {
      expires: new Date(Date.now()),
      httpOnly: true,
    };
    res.status(200).cookie("token", null, options).json({
      success: true,
      message: "User logged out successfully.",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
      success: false,
    });
  }
};


export const checkAuth = async(req,res) =>{
  try {
     if(!req.user){
      return res.status(401).json({
        message: "User is not authenticated",
        success: false,
      })
     }

     return res.status(200).json({
      message: "User is authenticated",
      success: true,
      user: req.user
     })
  } catch (error) {
     return res.status(500).json({
      message: error.message,
      success: false,
     })
  }
}
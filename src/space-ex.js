const express = require("express");
const mongoose = require("mongoose");
const cloudinary = require("cloudinary").v2;
const multer = require("multer");
const dotenv = require("dotenv");
const upload = multer({ dest: 'uploads/' })

dotenv.config();
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});
const app = express();
const PORT = 5000;

app.use(express.json())
const connectDb = async () => {
    const connectUrl = process.env.DB_Url || "mongodb://localhost:27017/space-ex"
    await mongoose.connect(connectUrl);
    console.log("db connected");
};

connectDb();

app.get("/", (req, res) => {
    res.send("home");
});

const UserSchema = new mongoose.Schema({
    userName: { type: String },
    userEmail: { type: String },
}, {
    timestamps: true,
});
const UserModel = mongoose.model("user", UserSchema)

const apartmentSchema = new mongoose.Schema({
    apartmentName: { type: String },
    apartmentAddress: { type: String },
    userEmail:{type:String},
    apartmentEmail: { type: String },
    apartmentImage: { type: String },
}, {
    timestamps: true,
});

const apartmentModel = mongoose.model("apartment", apartmentSchema)

app.post("/register", async (req, res) => {
    const { userEmail, userName } = req.body
    
    if (!userEmail || !userName) {
        return res.status(400).json({
            message: "please fill all required fields",
            data : null
        })
        
    } const emailUsed = await UserModel.findOne({userEmail:userEmail});
     if (emailUsed) {
        return res.status(409).json({
            message: "email already taken",
            data: null
        })
    }
    const user = await UserModel.create({
        userEmail,
        userName,
    });
    return res.status(201).json({
        message: "user registered successfully", data:
            user
    })


});

app.get("/users/count", async (req, res) => {
    try {
        const count = await UserModel.countDocuments();
        return res.status(200).json({
            message: "Total registered users retrieved successfully",
            count: count
        });
    } catch (error) {
        return res.status(500).json({ message: "Server error", error: error.message });
    }
});

app.post("/apartment", upload.single("apartmentImage"), async (req, res) => {
    const { apartmentAddress, userEmail, apartmentEmail, apartmentName } = req.body
    
    if (!apartmentAddress || !userEmail || !apartmentEmail || !req.file || !apartmentName) {
        return res.status(400).json({
            messsage: "please fill all fields for users",
            data: null
        });

    } const emailUsed = await apartmentModel.findOne({ apartmentEmail: apartmentEmail });
    if (emailUsed) {
        return res.status(409).json({
            message: "email already taken",
            data: null

        });
    }
    let cloudinaryResult;
    try {
           cloudinaryResult = await cloudinary.uploader.upload(req.file.path, {
        folder: "space_ex_apartments"
    
    });
        
    } catch (err) {
        console.error("cloudinary error:", err);

        return res.status(500).json({
            message: "failed to upload image",
            data: null
        });
}
    
    if (!cloudinaryResult || !cloudinaryResult.secure_url) {
        return res.status(500).json({
            message: "Failed to upload image",
            data: null,
        });
    }
    const apartment = await apartmentModel.create({
        apartmentAddress,
        userEmail,
        apartmentEmail,
        apartmentImage: cloudinaryResult.secure_url,
        apartmentName,
    });

    return res.status(201).json({
        message: "new apartment uploaded successfully",
        data: apartment
    })
});

app.get("/apartment/:email", async (req, res) => {
  try {
      const { email } = req.params;

    const apartment = await apartmentModel.findOne({ userEmail: email });
    
    if (!apartment) {
      return res.status(404).json({
        message: "apartment not found for this email address",
        data: null,
      });
    }

    return res.status(200).json({
      message: "apartment retrieved successfully",
      data: apartment,
    });
    
  } catch (error) {
    return res.status(500).json({
      message: "An internal server error occurred",
      error: error.message,
    });
  }
});


app.get("/apartments", async (req, res) => {
  try {
    const apartments = await apartmentModel.find();
      return res.status(200).json({
          message: "All registered apartments retrieved successfully",
          data: apartments
      });
  } catch (error) {
      return res.status(500).json({
          message: "Server error",
          error: error.message
      });
  }
});


app.listen(PORT, () => console.log(`app is running on port ${PORT}`))
const express = require("express");
const mongoose = require("mongoose");
const cloudinary = require("cloudinary").v2;
const multer = require("multer");
const dotenv = require("dotenv");
const upload = multer({ dest: 'uploads/' })

dotenv.config();
const app = express();
const PORT = 5000;

app.use(express.json())
const connectDb = async () => {
    const connectUrl = "mongodb://localhost:27017/space-ex" || process.env.DB_Url
    await mongoose.connect(connectUrl);
    console.log("db connected");
};

connectDb();

app.get("/", (req, res) => {
    res.send("home");
});

const UserSchema = new mongoose.Schema({
    userName: { type: "String" },
    userEmail: { type: "String" },
    isVerified: { type: "Boolean", default: false }
}, {
    timestamps: true,
});
const UserModel = mongoose.model("user", UserSchema)

const apartmentSchema = new mongoose.Schema({
    apartmentName: { type: "String" },
    apartmentAddress: { type: "String" },
    apartmentEmail: { type: "String" },
    apartmentImage: { type: "String" },
}, {
    timestamps: true,
});

const apartmentModel = mongoose.model("apartment", apartmentSchema)

app.post("/register/login", async (req, res) => {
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
    } const user = await UserModel.create({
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
    const { apartmentAddress, apartmentEmail, apartmentName } = req.body
    
    if (!apartmentAddress || !apartmentEmail || !req.file || !apartmentName) {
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

    const cloudinaryResult = await cloudinary.uploader.upload(req.file.path, {
        folder: "space_ex_apartments"
    });
    
    if (!cloudinaryResult || !cloudinaryResult.secure_url) {
        return res.status(500).json({
            message: "Failed to upload image",
            data: null,
        });
    }
    const apartment = await apartmentModel.create({
        apartmentAddress,
        apartmentEmail,
        apartmentImage: cloudinaryResult.secure_url,
        apartmentName,
    });

    return res.status(201).json({
        message: "new apartment uploaded successfully",
        data: apartment
    })
});

app.get("/apartment/:userEmail", async (req, res) => {
  const { email } = req.params;

  const apartment = await apartmentModel.findOne({ apartmentEmail: userEmai });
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
});

app.get("/apartments", async (req, res) => {
    try {
        const apartments = await apartmentModel.find();
        return res.status(200).json({
            message: "All registered apartments retrieved successfully",
            data: apartments
        });
    } catch (error) {
        return res.status(500).json({ message: "Server error", error: error.message });
    }
});


app.listen(PORT, () => console.log(`app is running on port ${PORT}`))
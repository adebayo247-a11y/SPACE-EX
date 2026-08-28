# SPACE-EX

# Space-Ex API

A backend RESTful API built with **Node.js**, **Express**, and **Mongoose (MongoDB)** to manage user registrations and apartment uploads with image storage.

## Features

- **User Registration**: Register unique profiles and check total user metrics.
- **Apartment Management**: Upload apartments with automatic cloud image hosting.
- **Cloud Storage**: Integrates **Multer** and **Cloudinary** for image file handling.
- **Validation**: Built-in logic to handle missing data and duplicate database items.
---

##  Installation & Setup

1. **Clone or navigate to the project directory:**
   ```bash
   cd space-ex
   ```

2. **Install dependencies:**
   ```bash
   npm install e.g express,mongoose,dotenv and so on.
   ```

3. **Set up your environment variables:**
   Create a `.env` file in the root directory and populate it with your credentials:
   ```env
   PORT=5000
   DB_Url=mongodb://localhost:27017/space-ex
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   ```

4. **Start the project:**
   ```bash
   npm run nodemon
   ```
   *The console should output: `db connected` and `app is running on port 5000`.*

---

## API Endpoints

### Users

#### Register a User
- **URL:** `/register`
- **Method:** `POST`
- **Body (JSON):**
  ```json
  {
    "userName": "tosin isreal",
    "userEmail": "john@yopmail.com"
  }
  ```

#### Get Registered Users Count
- **URL:** `/users/count`
- **Method:** `GET`

---

### Apartments

#### Create a New Apartment
- **URL:** `/apartment`
- **Method:** `POST`
- **Form Fields:**
  - `apartmentName` (Text)
  - `apartmentAddress` (Text)
  - `apartmentEmail` (Text)
  - `apartmentImage` (File / Image)

#### Get All Apartments
- **URL:** `/apartments`
- **Method:** `GET`

#### Get Single Apartment By Email
- **URL:** `/apartment/:email`
- **Method:** `GET`
- **Example:** `/apartment/john@yopmail.com`


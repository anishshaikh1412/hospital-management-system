import compression from "compression";
import cookieParser from "cookie-parser";
import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import mongoSanitize from "express-mongo-sanitize";
import helmet from "helmet";
import hpp from "hpp";
import xss from "xss-clean";

import corsOptions from "./config/corsOptions.js";
import connectDB from "./config/db.js";
import errorHandler from "./middleware/error/errorHandler.js";
import notFound from "./middleware/error/notFound.js";
import { limiter } from "./middleware/rateLimit/rateLimiter.js";
import adminRoute from "./routes/adminRoute.js";
import authRoute from "./routes/authRoute.js";
import batchRoute from "./routes/batchRoute.js";
import doctorRoute from "./routes/doctorRoute.js";
import expenseRoute from "./routes/expenseRoute.js";
import inventoryRoute from "./routes/inventoryRoute.js";
import issueRoute from "./routes/issueRoute.js";
import patientRoute from "./routes/patientRoute.js";
import paymentRoute from "./routes/paymentRoute.js";
import productRoute from "./routes/productRoute.js";
import purchaseRoute from "./routes/purchaseRoute.js";
import supplierRoute from "./routes/supplierRoute.js";
import userRoute from "./routes/userRoute.js";

dotenv.config();

const app = express();
const port = process.env.PORT || 8000;

// Middleware
app.use(express.json());
app.use(cors(corsOptions));
app.use(compression());
app.use(cookieParser());
app.use(helmet());
app.use(xss());
app.use(mongoSanitize());
app.use(hpp());
app.use(limiter);

// Test Route
app.get("/", (req, res) => {
  res.send("API is working :-)");
});

// Routes
app.use("/api/v1/auth", authRoute);
app.use("/api/v1/users", userRoute);
app.use("/api/v1/doctors", doctorRoute);
app.use("/api/v1/admin", adminRoute);
app.use("/api/v1/payments", paymentRoute);
app.use("/api/v1/expenses", expenseRoute);
app.use("/api/v1/inventory", inventoryRoute);
app.use("/api/v1/issues", issueRoute);
app.use("/api/v1/patients", patientRoute);
app.use("/api/v1/batches", batchRoute);
app.use("/api/v1/suppliers", supplierRoute);
app.use("/api/v1/products", productRoute);
app.use("/api/v1/purchases", purchaseRoute);

// Error Handling Middleware
app.use(errorHandler);

// 404 Route
app.use(notFound);

app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Server is running on port ${port}`);
  connectDB();
});

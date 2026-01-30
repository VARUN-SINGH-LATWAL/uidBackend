import express from "express";
import dotenv from "dotenv";

import customerRoutes from "./modules/Customer_Info/presentation/customer.routes.js"

import custSuggestion from "./modules/Customer_Suggestion/presentation/custSuggestion.routes.js"

import {errorHandler} from "./shared/middlewares/errorHandler.js"

dotenv.config();

const app = express();
app.use(express.json());

app.use("/api/suggestion", custSuggestion);

app.use("/api", customerRoutes);


// Global error handler (must be last)
app.use(errorHandler);

app.listen(process.env.PORT, () => {
  console.log(`🚀 Server running on port ${process.env.PORT}`);
});

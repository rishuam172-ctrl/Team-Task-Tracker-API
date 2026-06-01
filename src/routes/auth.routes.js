import express from "express";
const router = express.Router();
import * as authController from "../controllers/auth.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { validate } from "../middleware/validate.js";
import {
  registerValidator,
  loginValidator,
  refreshValidator,
} from "../validators/auth.validator.js";

// create org + admin user
router.post(
  "/register",
  registerValidator,
  (req, res, next) => {
    console.log("Register request body:");
    next();
  },
  validate,
  authController.register,
);

router.post("/login", loginValidator, validate, authController.login);

router.post("/refresh", refreshValidator, validate, authController.refresh);

router.post("/logout", refreshValidator, validate, authController.logout);

router.get("/me", authenticate, authController.me);

export default router;

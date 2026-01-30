import { Router } from "express";
import {customerController} from "./customer.controller.js"

const router = Router()

router.get("/:key/:value", customerController.getCustomerInfo)

export default router ; 
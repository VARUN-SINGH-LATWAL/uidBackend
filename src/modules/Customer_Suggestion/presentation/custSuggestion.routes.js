import { Router } from "express";
import { CustSuggestion } from "../presentation/custSuggestion.controller.js"

const router = Router()

router.get("/ai/:id", CustSuggestion.getAiSuggestion)
router.get("/:key/:value", CustSuggestion.getCustSuggestion)

export default router ; 
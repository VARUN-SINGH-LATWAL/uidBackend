import { AccessCustSuggestion } from "../infrastructure/accessCustSuggestion.js"
import { GetCustSuggestion } from "../application/getCustSuggestion.js"
import { GetAiSuggestion } from "../application/getAiCustSuggestion.js"

const repo = new AccessCustSuggestion()

export class CustSuggestion{
    static async getCustSuggestion(req,res,next){
        try {
            const useCase = new GetCustSuggestion(repo)
            const custSuggestion = await useCase.execute(req.params.key, req.params.value)
            res.json(custSuggestion)
        } catch (error) {
            next(error)
        }
    }

     static async getAiSuggestion(req,res,next){
        try {
            const useCase = new GetAiSuggestion(repo)
            const custSuggestion = await useCase.execute(req.params.id)
            res.json(custSuggestion)
        } catch (error) {
            next(error)
        }
    }
}
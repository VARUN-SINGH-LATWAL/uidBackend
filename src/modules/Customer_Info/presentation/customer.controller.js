import { AccessCustomerRepository } from "../infrastructure/accessCustomerRepository.js";
import { GetCustomerInfo } from "../application/getCustomerInfo.js";

const repo = new AccessCustomerRepository();

export class customerController {
  static async getCustomerInfo(req, res, next) {
    try {
      const useCase = new GetCustomerInfo(repo);
      const customerInfo = await useCase.execute(req.params.key, req.params.value);
      res.json(customerInfo);
    } catch (error) {
      next(error);
    }
  }
}

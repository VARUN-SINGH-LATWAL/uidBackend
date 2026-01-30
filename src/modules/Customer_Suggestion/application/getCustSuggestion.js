export class GetCustSuggestion {
  constructor(customerSuggestion) {
    this.customerSuggestion = customerSuggestion;
  }

  async execute(key,value) {
    return await this.customerSuggestion.getCustSuggestion(key,value);
  }
}

export class GetAiSuggestion{
    constructor(customerSuggestion) {
    this.customerSuggestion = customerSuggestion;
  }

  async execute(id) {
    return await this.customerSuggestion.getAiSuggestion(id);
  }
}
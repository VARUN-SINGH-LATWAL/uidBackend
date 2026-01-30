export class GetCustomerInfo {
  constructor(customerRepository) {
    this.customerRepository = customerRepository;
  }

  async execute(key,value) {
    return await this.customerRepository.getCustomerInfo(key,value);
  }
}

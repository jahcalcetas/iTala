export interface BankProvider {
  id: string;
  name: string;
  type: 'bank' | 'ewallet';
  searchKeywords: string;
}
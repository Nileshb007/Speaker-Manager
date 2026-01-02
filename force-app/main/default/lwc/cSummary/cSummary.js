import { LightningElement, api } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';

export default class CSummary extends NavigationMixin(LightningElement) {
  @api account;

  get accountName() {
    return this.account?.Name || 'No Account selected';
  }

  get accountCity() {
    return this.account?.BillingCity || 'no billing city';
  }

  get formattedRevenue() {
    if (this.account?.AnnualRevenue) {
      return new Intl.NumberFormat().format(this.account.AnnualRevenue);
    }
    return '—';
  }

  get ownerId() {
    return this.account?.OwnerId || null;
  }

  openOwner(event) {
    const ownerId = event.currentTarget.dataset.id;
    this[NavigationMixin.Navigate]({
      type: 'standard__recordPage',
      attributes: {
        recordId: ownerId,
        objectApiName: 'User',
        actionName: 'view'
      }
    });
  }
}
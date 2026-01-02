import { LightningElement, api } from 'lwc';

export default class ComponentOppo extends LightningElement {
  @api recordId;
  activeTab = 'details';

  get isDetailsTab() {
    return this.activeTab === 'details';
  }

  get isLineItemsTab() {
    return this.activeTab === 'lineitems';
  }

  get isLineQuoteTab() {
    return this.activeTab === 'lineitems';
  }

    get isLineQuoteTab() {
    return this.activeTab === 'lineitems';
  }

   get isSalesTab() {
    return this.activeTab === 'salesOrder';
  }

   get isinvoiceTab() {
    return this.activeTab === 'invoice';
  }

    get isnotesTab() {
    return this.activeTab === 'notes';
  }



  handleTabChange(event) {
    this.activeTab = event.target.value;
  }
}
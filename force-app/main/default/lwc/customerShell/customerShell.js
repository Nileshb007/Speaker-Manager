import { LightningElement, api, track } from 'lwc';
import getAccount360Data from '@salesforce/apex/C360_DataAggregator_Ctrl.getAccount360Data';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { NavigationMixin } from 'lightning/navigation';

export default class CustomerShell extends NavigationMixin(LightningElement) {
  @api recordId;
  @track account ;
  @track recentCases = [];
  @track opps = [];
  @track error = null;

  connectedCallback() {
    console.log('DEBUG recordId:', this.recordId);
    this.loadData();
  }

  loadData() {
    getAccount360Data({ accountId: this.recordId })
      .then(result => {
        this.account = result.account;
        this.recentCases = result.recentCases;
        this.opps = result.opps;
      })
      .catch(error => {
        this.error = error;
        this.dispatchEvent(
          new ShowToastEvent({
            title: 'Error loading Customer 360',
            message: error.body?.message || 'Unknown error',
            variant: 'error'
          })
        );
      });
  }

  handleCreateCase() {
    this.loadData(); // refresh after case created
  }

  openOpportunity(event) {
    const oppId = event.currentTarget.dataset.id;

    this[NavigationMixin.Navigate]({
      type: 'standard__recordPage',
      attributes: {
        recordId: oppId,
        objectApiName: 'Opportunity',
        actionName: 'view'
      }
    });
  }
}
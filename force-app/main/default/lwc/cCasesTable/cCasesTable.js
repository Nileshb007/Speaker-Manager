import { LightningElement, api, track } from 'lwc';

const cols = [
  { label: 'Case #', fieldName: 'CaseNumber' },
  { label: 'Subject', fieldName: 'Subject' },
  { label: 'Status', fieldName: 'Status' },
  { label: 'Priority', fieldName: 'Priority' }
];

export default class CCasesTable extends LightningElement {
  @api cases = [];
  @track columns = cols;

  createCase() {
    this.dispatchEvent(
      new CustomEvent('createcase', {
        detail: { source: 'cCasesTable' }
      })
    );
  }
}
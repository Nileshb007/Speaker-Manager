import { LightningElement, wire, track } from 'lwc';
import getSingleAccount from '@salesforce/apex/AccountController.getSingleAccount';

export default class SingleAccount extends LightningElement {
    @track account;
    @track error;

    @wire(getSingleAccount)
    wiredAccount({ error, data }) {
        if (data) {
            this.account = data;
            this.error = undefined;
        } else if (error) {
            this.error = error;
            this.account = undefined;
        }
    }
}
import { LightningElement, api, track } from 'lwc';

export default class ChildAccountEditor extends LightningElement {
    @api account;
    @track newName = '';

    handleNameChange(event) {
        this.newName = event.target.value;
    }

    handleUpdate() {
        const eventDetail = {
            accId: this.account.Id,
            newName: this.newName
        };
        this.dispatchEvent(new CustomEvent('updateaccount', { detail: eventDetail }));
    }
}
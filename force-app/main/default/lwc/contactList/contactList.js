import { LightningElement, wire, track } from 'lwc';
import getContacts from '@salesforce/apex/ContactController.getContacts';

export default class ContactList extends LightningElement {
    @track contactList = [];
    @track inputValue = ''; // ✅ This was missing
    error;

    // Load contacts
    @wire(getContacts)
    wiredContacts({ data, error }) {
        if (data) {
            this.contactList = data;
            this.error = undefined;
        } else if (error) {
            this.error = error;
            this.contactList = [];
        }
    }

    // ✅ Handle input change event
    handleInputChange(event) {
        this.inputValue = event.target.value;
    }

    // ✅ Optional: Remove contact from the list (UI only)
    handleRemove(event) {
        const idToRemove = event.target.dataset.id;
        this.contactList = this.contactList.filter(contact => contact.Id !== idToRemove);
    }
}
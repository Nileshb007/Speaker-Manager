import {LightningElement, track, wire} from 'lwc';
import getContact from '@salesforce/apex/ContactManagerController.getContact';
import createContact from '@salesforce/apex/ContactManagerController.createContact';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { refreshApex } from '@salesforce/apex';

export default class ContactManager extends LightningElement {
    @track contacts;
    @track error;

    @track firstName = '';
    @track lastName = '';
    @track email = '';

    wiredContactResult; // to refresh manually

    @wire(getContact)
    wiredContacts(result) {
        this.wiredContactResult = result; // save for refresh
        const { data, error } = result;
        if (data) {
            this.contacts = data;
            this.error = undefined;
        } else if (error) {
            this.error = error;
            this.contacts = undefined;
        }
    }

    handleFirstNameChange(event) {
        this.firstName = event.target.value;
    }

    handleLastNameChange(event) {
        this.lastName = event.target.value;
    }

    handleEmailChange(event) {
        this.email = event.target.value;
    }

    handleAddContact() {
        createContact({
            firstName: this.firstName,
            lastName: this.lastName,
            email: this.email
        })
        .then(() => {
            this.showToast('Success', 'Contact created!', 'success');

            // Clear form
            this.firstName = '';
            this.lastName = '';
            this.email = '';

            // Refresh the contact list
            return refreshApex(this.wiredContactResult);
        })
        .catch(error => {
            this.showToast('Error', error.body.message, 'error');
        });
    }

    showToast(title, message, variant) {
        this.dispatchEvent(
            new ShowToastEvent({
                title,
                message,
                variant
            })
        );
    }
}
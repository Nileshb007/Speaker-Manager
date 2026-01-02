import { LightningElement, track, wire } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { getPicklistValues, getObjectInfo } from 'lightning/uiObjectInfoApi';
import GENDER_IDENTITY_FIELD from '@salesforce/schema/Contact.GenderIdentity';
import CONTACT_OBJECT from '@salesforce/schema/Contact';

export default class AddMultipleContacts extends LightningElement {
    recordTypeId;
    genderOptions = [];
    @track contacts = [];

    // Fetch Object Info & Record Type ID
    @wire(getObjectInfo, { objectApiName: CONTACT_OBJECT })
    wiredContactObjectInfo({ data, error }) {
        if (data) {
            this.recordTypeId = data.defaultRecordTypeId;
        } else if (error) {
            console.error('Error fetching object info:', error);
        }
    }

    // Fetch Picklist Values
    @wire(getPicklistValues, { recordTypeId: '$recordTypeId', fieldApiName: GENDER_IDENTITY_FIELD })
    wiredGenderPicklistValues({ data, error }) {
        if (data) {
            this.genderOptions = data.values.map(item => ({
                label: item.label,
                value: item.value
            }));
        } else if (error) {
            console.error('Error fetching picklist values:', error);
        }
    }

    // Ensure at least one row is displayed by default
    connectedCallback() {
        this.contacts = [{ tempId: Date.now(), firstName: '', lastName: '', email: '', gender: '' }];
    }

    // Add new contact row dynamically
    addNewClickHandler() {
        this.contacts = [...this.contacts, { tempId: Date.now(), firstName: '', lastName: '', email: '', gender: '' }];
    }

    // Delete a contact row, ensuring at least one remains
    handleDelete(event) {
        const tempId = Number(event.currentTarget.dataset.id);
        if (this.contacts.length > 1) {
            this.contacts = [...this.contacts.filter(contact => contact.tempId !== tempId)];
        }
    }

    // Handle input changes and update the contacts array
    handleInputChange(event) {
        const field = event.target.name;
        const tempId = Number(event.target.dataset.id);
        this.contacts = this.contacts.map(contact =>
            contact.tempId === tempId ? { ...contact, [field]: event.target.value } : contact
        );
    }

    // Submit Function: Validates contacts, ensures data exists, then fires success/error message
    handleSubmit() {
        console.log('Submitting contacts:', JSON.stringify(this.contacts)); // Debug log

        // Validate: Ensure all fields are filled
        const hasEmptyFields = this.contacts.some(contact =>
            !contact.firstName || !contact.lastName || !contact.email || !contact.gender
        );

        if (hasEmptyFields) {
            // Show error toast if any field is empty
            this.dispatchEvent(new ShowToastEvent({
                title: 'Error',
                message: 'All fields must be filled before submitting.',
                variant: 'error'
            }));
        } else {
            // Simulating contact storage (could be an Apex call)
            console.log('Contacts stored:', JSON.stringify(this.contacts));

            // Show success toast with contact count
            this.dispatchEvent(new ShowToastEvent({
                title: 'Success!',
                message: `Successfully added ${this.contacts.length} contact(s).`,
                variant: 'success'
            }));
        }
    }
}
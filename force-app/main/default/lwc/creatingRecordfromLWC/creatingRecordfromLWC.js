import { LightningElement, track } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { createRecord } from 'lightning/uiRecordApi';
import CONTACT_OBJECT from '@salesforce/schema/Contact';
import FIRSTNAME_FIELD from '@salesforce/schema/Contact.FirstName';
import LASTNAME_FIELD from '@salesforce/schema/Contact.LastName';
import EMAIL_FIELD from '@salesforce/schema/Contact.Email';


export default class CreatingRecordfromLWC extends LightningElement {
    @track firstName = '';
    @track lastName = '';
    @track email = '';


    handleFirstNameChange(event){
        this.firstName = event.target.value;
    }

    
    handleLastNameChange(event){
        this.LastName = event.target.value;
    }

    
    handleEmailChange(event){
        this.Email = event.target.value;
    }

    createContact(){
          const fields = {};
        fields[FIRSTNAME_FIELD.fieldApiName] = this.firstName;
        fields[LASTNAME_FIELD.fieldApiName] = this.lastName;
        fields[EMAIL_FIELD.fieldApiName] = this.email;

        
        const recordInput = { apiName: CONTACT_OBJECT.objectApiName, fields };

        createRecord(recordInput)
        .then(contact => {
                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Success',
                        message: 'Contact created with ID: ' + contact.id,
                        variant: 'success',
                    })
                );
        

                this.firstName = '';
                this.lastName = '';
                this.email = '';
            })
          .catch(error => {
    let customMessage = 'An unknown error occurred while creating the contact.';
    if (error.body && error.body.message) {
        if (error.body.message.includes('Required fields are missing')) {
            customMessage = 'Please fill all mandatory fields (e.g., Last Name).';
        } else if (error.body.message.includes('FIELD_CUSTOM_VALIDATION_EXCEPTION')) {
            customMessage = 'Record failed a validation rule. Please check your inputs.';
        } else if (error.body.message.includes('INSUFFICIENT_ACCESS_ON_CROSS_REFERENCE_ENTITY')) {
            customMessage = 'You do not have permission to assign this Account.';
        } else {
            customMessage = error.body.message;
        }
    }

    this.dispatchEvent(
        new ShowToastEvent({
            title: 'Error creating record',
            message: customMessage,
            variant: 'error',
        })
    );
});


    }

}
import { LightningElement, wire } from 'lwc';
import { subscribe, MessageContext } from 'lightning/messageService';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

import SPEAKER_CHANNEL from '@salesforce/messageChannel/speakerMessageChannel__c';
import getSpeakerDetails from '@salesforce/apex/SpeakerManagerController.getSpeakerDetails';
import checkAvailability from '@salesforce/apex/SpeakerManagerController.checkAvailability';
import createAssignment from '@salesforce/apex/SpeakerManagerController.createAssignment';

export default class BookSession extends LightningElement {

    speakerId;
    bio;
    speciality;

    selectedDate;
    isCreateDisabled = true;

    // Disable past dates
    minDate = new Date().toISOString().split('T')[0];

    @wire(MessageContext) messageContext;

    // Listen to speaker selection
    connectedCallback() {
        subscribe(this.messageContext, SPEAKER_CHANNEL, (message) => {
            this.speakerId = message.speakerId;
            this.reset();
            this.loadSpeaker();
        });
    }

    reset() {
        this.selectedDate = null;
        this.isCreateDisabled = true;
    }

    loadSpeaker() {
        getSpeakerDetails({ speakerId: this.speakerId })
            .then(result => {
                this.bio = result.Bio__c;
                this.speciality = result.Speciality__c;
            });
    }

    // Date selection → availability check
    handleDateChange(event) {
        this.selectedDate = event.target.value;

        checkAvailability({
            speakerId: this.speakerId,
            sessionDate: this.selectedDate
        })
        .then(isAvailable => {
            if (isAvailable) {
                this.isCreateDisabled = false;
            } else {
                this.isCreateDisabled = true;
                this.showToast(
                    'Error',
                    'Slot is already booked, try another date',
                    'error'
                );
            }
        });
    }

    // Create assignment
    handleCreate() {
        createAssignment({
            speakerId: this.speakerId,
            sessionDate: this.selectedDate
        })
        .then(() => {
            this.showToast(
                'Success',
                'Speaker assigned successfully',
                'success'
            );
            this.isCreateDisabled = true;
        })
        .catch(error => {
            this.showToast(
                'Error',
                error.body?.message || 'Server error',
                'error'
            );
        });
    }

    showToast(title, message, variant) {
        this.dispatchEvent(
            new ShowToastEvent({ title, message, variant })
        );
    }
}
import { LightningElement, api, wire } from 'lwc';
import { publish, MessageContext } from 'lightning/messageService';
import SPEAKER_CHANNEL from '@salesforce/messageChannel/speakerMessageChannel__c';

export default class SpeakerList extends LightningElement {

    @api speakers;

    columns = [
        { label: 'Name', fieldName: 'Name' },
        { label: 'Email', fieldName: 'Email__c' },
        { label: 'Speciality', fieldName: 'Speciality__c' },
        {
            type: 'button',
            typeAttributes: {
                label: 'Book Session',
                name: 'book'
            }
        }
    ];

    @wire(MessageContext) messageContext;

    handleRowAction(event) {
        const speakerId = event.detail.row.Id;

        publish(this.messageContext, SPEAKER_CHANNEL, {
            speakerId: speakerId
        });
    }
}
import { LightningElement, track } from 'lwc';
import { publish, MessageContext } from 'lightning/messageService';



export default class PublisherComponent extends LightningElement {
    @track accountName = '';

    // Required for LMS
   
    handleChange(event) {
        this.accountName = event.target.value;
    }

    publishMessage() {
        const payload = { accountName: this.accountName };
        publish(this.messageContext, ACCOUNT_MESSAGE, payload);
        console.log('Published:', payload);
    }
}
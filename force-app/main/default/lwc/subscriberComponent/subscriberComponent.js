import { LightningElement, track, wire } from 'lwc';
import { subscribe, MessageContext } from 'lightning/messageService';


export default class SubscriberComponent extends LightningElement {
    @track receivedAccount;

    @wire(MessageContext) messageContext;

    connectedCallback() {
        this.subscribeToMessage();
    }

    subscribeToMessage() {
        subscribe(this.messageContext, ACCOUNT_MESSAGE, (message) => {
            this.handleMessage(message);
        });
    }

    handleMessage(message) {
        this.receivedAccount = message.accountName;
        console.log('Received:', this.receivedAccount);
    }
}
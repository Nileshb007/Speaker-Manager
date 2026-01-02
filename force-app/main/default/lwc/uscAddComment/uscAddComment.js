import { LightningElement, api, track } from 'lwc';
import addComment from '@salesforce/apex/CaseService.addComment';

export default class UscAddComment extends LightningElement {

    @api recordId;        // Case Id
    @track commentText = '';

    handleChange(event) {
        this.commentText = event.target.value;
    }

    close() {
        this.dispatchEvent(new CustomEvent('closemodal'));
    }
connectedCallback() {
    console.log('CHILD recordId:', this.recordId);
}


    save() {
        addComment({ 
            caseId: this.recordId, 
            body: this.commentText 
        })
        .then(() => {
            this.dispatchEvent(new CustomEvent('closemodal'));
        })
        .catch(error => console.error(error));
    }
}
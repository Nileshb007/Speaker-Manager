import { LightningElement, api, track, wire } from 'lwc';
import getCaseComments from '@salesforce/apex/CaseService.getCaseComments';
import addComment from '@salesforce/apex/CaseService.addComment';
import { CurrentPageReference } from 'lightning/navigation';

export default class UscCaseDetails extends LightningElement {

    @api recordId;           
    @track comments = [];    
    @track showCommentModal = false;

     @wire(CurrentPageReference)
    getStateParameters(currentPageReference) {
        if (currentPageReference) {
            this.recordId = currentPageReference.state.c__recordId;
            console.log('RecordId received in Details: ', this.recordId);
        }
    }

    // load comments
    @wire(getCaseComments, { caseId: '$recordId' })
    wiredComments({ data, error }) {
        if (data) {
            this.comments = data;     
        }
        if (error) {
            console.error(error);
        }
    }

  connectedCallback() {
    console.log('PARENT recordId:', this.recordId);
}



    // open comment modal
    openComment() {
        this.showCommentModal = true;
    }

    // close comment modal (event from child)
    closeComment() {
        this.showCommentModal = false;
    }

    openEdit() {
        // coming in next step
    }
}
import { LightningElement, track } from 'lwc';
import getLoanDetails from '@salesforce/apex/LoanController.getLoanDetails';
import getLoanCount from '@salesforce/apex/LoanController.getLoanCount';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

const COLUMNS = [
    { label: 'Name', fieldName: 'Name' },
    { label: 'Candidate', fieldName: 'Candidate_Name__c' },
    { label: 'Amount', fieldName: 'Loan_Amount__c', type: 'currency' },
    {
        type: 'button',
        typeAttributes: {
            label: 'View Approver',
            name: 'approvedBy',
            title: 'View who approved this loan',
            variant: 'brand',
            iconPosition: 'left'
        }
    },
    {
        type: 'button',
        typeAttributes: {
            label: 'View Status',
            name: 'status',
            title: 'View loan status',
            variant: 'brand-outline',
            iconPosition: 'left'
        }
    }
];

export default class LoanDetailsComponent extends LightningElement {
    @track loanList = [];
    @track error;
    columns = COLUMNS;

    pageSize = 5;
    pageNumber = 1;
    totalRecords = 0;

    disablePrev = true;
    disableNext = false;
    @track isLoading = false;

    // Modal data
    @track isModalOpen = false;
    @track modalHeader = '';
    @track modalContent = '';

    connectedCallback() {
        this.loadCount();
        this.loadLoans();
    }

    loadLoans() {
        this.isLoading = true;
        getLoanDetails({ pageSize: this.pageSize, pageNumber: this.pageNumber })
            .then(result => {
                this.loanList = result;

                // Optional: Log data to verify shape
                console.log('Loaded loanList:', JSON.stringify(this.loanList));

                this.updatePaginationControls();
                this.error = undefined;
            })
            .catch(error => {
                this.loanList = [];
                this.error = error.body ? error.body.message : error.message;
                this.showToast('Error', this.error, 'error');
            })
            .finally(() => {
                this.isLoading = false;
            });
    }

    loadCount() {
        getLoanCount()
            .then(count => {
                this.totalRecords = count;
                this.updatePaginationControls();
                this.error = undefined;
            })
            .catch(error => {
                this.error = error.body ? error.body.message : error.message;
                this.showToast('Error', this.error, 'error');
            });
    }

    updatePaginationControls() {
        this.disablePrev = this.pageNumber === 1;
        this.disableNext = this.pageNumber * this.pageSize >= this.totalRecords;
    }

    handlePrevious() {
        if (this.pageNumber > 1) {
            this.pageNumber--;
            this.loadLoans();
        }
    }

    handleNext() {
        if (this.pageNumber * this.pageSize < this.totalRecords) {
            this.pageNumber++;
            this.loadLoans();
        }
    }

    handleRowAction(event) {
        const actionName = event.detail.action.name;
        const row = event.detail.row;

        const approvals = row.Loan_Approvals__r;
        const approval = approvals && approvals.length > 0 ? approvals[0] : {};

        if (actionName === 'approvedBy') {
            this.modalHeader = 'Approved By';
            this.modalContent = approval.Approved_By__c || 'Not Available';
        } else if (actionName === 'status') {
            this.modalHeader = 'Approval Status';
            this.modalContent = approval.Approval_Stage__c || 'Pending';
        }
        this.isModalOpen = true;
    }

    closeModal() {
        this.isModalOpen = false;
    }

    showToast(title, message, variant) {
        this.dispatchEvent(new ShowToastEvent({
            title: title,
            message: message,
            variant: variant,
        }));
    }
}
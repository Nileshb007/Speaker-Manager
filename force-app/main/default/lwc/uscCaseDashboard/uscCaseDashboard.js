import { LightningElement,track,wire} from 'lwc';
import getCases from '@salesforce/apex/CaseService.getCases';
export default class UscCaseDashboard extends LightningElement {



@track searchKey =  '';

 @track statusFilter = '';
    @track priorityFilter = '';

     @track caseList = [];

     page = 1;
    pageSize = 10;
    totalRecords = 0;

       columns = [
        { label: 'Case Number', fieldName: 'CaseNumber' },
        { label: 'Subject', fieldName: 'Subject' },
        { type: 'button', typeAttributes: 
            { label: 'Open', name: 'open_case', variant: 'brand' } }
    ];

      @wire(getCases, {
        searchKey: '$searchKey',
        status: '$statusFilter',
        priority: '$priorityFilter',
        page: '$page',
        pageSize: '$pageSize'
    })
    wiredCases({ data, error }) {
        if (data) {
            this.caseList = data.records;     // store returned records
            this.totalRecords = data.total;   // store total count
        }
        if (error) {
            console.error(error);
        }
    }

    
    // update search key on typing
    handleSearch(event) {
        this.searchKey = event.target.value;
    }

    // update status filter
    handleStatusChange(event) {
        this.statusFilter = event.detail.value;
    }

    // update priority filter
    handlePriorityChange(event) {
        this.priorityFilter = event.detail.value;
    }

    handlePrev() { this.page--; }
    handleNext() { this.page++; }
}
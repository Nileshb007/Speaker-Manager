import { LightningElement, wire } from 'lwc';
import getMyLeaves from '@salesforce/apex/LeaveRequstController.getMyLeaves';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import id from '@salesforce/user/Id';
import { refreshApex } from '@salesforce/apex';

const COLUMNS = [
    { label: 'Request Id', fieldName: 'Name', cellAttributes: { class: { fieldName: 'cellClass' }, style: { fieldName: 'cellStyle' } } },
    { label: 'From date', fieldName: 'From_Date__c', cellAttributes: { class: { fieldName: 'cellClass' }, style: { fieldName: 'cellStyle' } } },
    { label: 'To date', fieldName: 'To_Date__c', cellAttributes: { class: { fieldName: 'cellClass' }, style: { fieldName: 'cellStyle' } } },
    { label: 'Reason', fieldName: 'Reason__c', cellAttributes: { class: { fieldName: 'cellClass' }, style: { fieldName: 'cellStyle' } } },
    { label: 'Status', fieldName: 'Status__c', cellAttributes: { class: { fieldName: 'cellClass' }, style: { fieldName: 'cellStyle' } } },
    { label: 'Manager Comment', fieldName: 'Manager_Comment__c', cellAttributes: { class: { fieldName: 'cellClass' }, style: { fieldName: 'cellStyle' } } },
    {
        type: 'button',
        typeAttributes: {
            label: 'Edit',
            name: 'Edit',
            title: 'Edit',
            value: 'Edit',
            disabled: { fieldName: 'isEditDisabled' }
        },
        cellAttributes: { class: { fieldName: 'cellClass' }, style: { fieldName: 'cellStyle' } }
    }
];

export default class MyLeaves extends LightningElement {
    columns = COLUMNS;
    myLeaves = [];
    myLeavesWireResult;
    showModalPopup = false;
    objectApiName = 'LeaveRequest__c';
    recordId = '';
    currentUserId = id;

    @wire(getMyLeaves)
    wiredMyLeaves(result) {
        this.myLeavesWireResult = result;
        if (result.data) {
            this.myLeaves = result.data.map(a => ({
                ...a,
                cellClass: a.Status__c === 'Approved' ? 'slds-theme_success' : '',
                cellStyle: a.Status__c === 'Rejected' ? 'background-color:rgb(253, 3, 3); color: white;' : '',
                isEditDisabled: a.Status__c !== 'Pending'
            }));
        }
        if (result.error) {
            console.error("Error occurred while fetching my leaves:", result.error);
        }
    }

    get noRecordsFound() {
        return this.myLeaves.length === 0;
    }

    newRequestClickHandler() {
        this.showModalPopup = true;
        this.recordId = ''; 
    }

    popupCloseHandler() {
        this.showModalPopup = false;
    }

    rowActionHandler(event) {
        this.showModalPopup = true;
        this.recordId = event.detail.row.id;
    }

    successHandler(event) {
        this.showModalPopup = false;
        this.showToast('Data Saved successfully');
        refreshApex(this.myLeavesWireResult);
    }

    submitHandler(event) {
        event.preventDefault();
        const fields = { ...event.detail.fields };
        fields.Status__c = 'Pending';

        if (new Date(fields.From_Date__c) > new Date(fields.To_Date__c)) {
            this.showToast('From date should be less than to date', 'Error', 'error');
        } else if (new Date() > new Date(fields.From_Date__c)) {
            this.showToast('From date should be greater than TODAY', 'Error', 'error');   
        } else {
            this.template.querySelector("lightning-record-edit-form").submit(fields);
        }

        console.log("Submit handler triggered!", fields);
    }

    showToast(message, title = 'Success', variant = 'success') {
        const event = new ShowToastEvent({
            title,
            message,
            variant
        });
        this.dispatchEvent(event);
    }
}
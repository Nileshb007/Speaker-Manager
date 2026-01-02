import { LightningElement, api, track, wire } from 'lwc';
import { getRecord } from 'lightning/uiRecordApi';
import { getObjectInfo, getPicklistValues } from 'lightning/uiObjectInfoApi';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

import SUBJECT_FIELD from '@salesforce/schema/Case.Subject';
import STATUS_FIELD from '@salesforce/schema/Case.Status';
import PRIORITY_FIELD from '@salesforce/schema/Case.Priority';

import CASE_OBJECT from '@salesforce/schema/Case';

import getTasks from '@salesforce/apex/QuickEditorService.getTasks';
import updateCase from '@salesforce/apex/QuickEditorService.updateCase';
import updateTasks from '@salesforce/apex/QuickEditorService.updateTasks';

export default class UscCaseQuickEditor extends LightningElement {

    @api recordId;

    subject;
    status;
    priority;

    statusOptions = [];
    priorityOptions = [];

    @track taskList = [];
    @track draftValues = [];

      @wire(getRecord, {
        recordId: '$recordId',
        fields: [SUBJECT_FIELD, STATUS_FIELD, PRIORITY_FIELD]
    })
    wiredCase({ data }) {
        if (data) {
            this.subject = data.fields.Subject.value;
            this.status = data.fields.Status.value;
            this.priority = data.fields.Priority.value;
        }
    }

        // ------------------------
    @wire(getObjectInfo, { objectApiName: CASE_OBJECT })
    caseInfo;

      // Picklist Values
    // ------------------------
    @wire(getPicklistValues, {
        recordTypeId: '$caseInfo.data.defaultRecordTypeId',
        fieldApiName: STATUS_FIELD
    })
    wiredStatus({ data }) {
        if (data) this.statusOptions = data.values;
    }

    @wire(getPicklistValues, {
        recordTypeId: '$caseInfo.data.defaultRecordTypeId',
        fieldApiName: PRIORITY_FIELD
    })
    wiredPriority({ data }) {
        if (data) this.priorityOptions = data.values;
    }



 // ------------------------
    // Inputs
    // ------------------------
    handleSubjectChange(e) {
        this.subject = e.target.value;
    }

    handleStatusChange(e) {
        this.status = e.target.value;
    }

    handlePriorityChange(e) {
        this.priority = e.target.value;
    }



 saveCase() {
        updateCase({
            caseId: this.recordId,
            subject: this.subject,
            status: this.status,
            priority: this.priority
        })
        .then(() => {
            this.showToast('Success', 'Case updated successfully', 'success');
        })
        .catch(error => {
            console.error(error);
            this.showToast('Error', error.body.message, 'error');
        });
    }

    //Load Tasks
    // ------------------------
    connectedCallback() {
        getTasks({ caseId: this.recordId })
        .then(res => this.taskList = res)
        .catch(err => console.error(err));
    }

columns = [
        { label: 'Subject', fieldName: 'Subject', editable: true },
        { label: 'Status', fieldName: 'Status', editable: true },
        { label: 'Due Date', fieldName: 'ActivityDate', type: 'date', editable: true }
    ];

      handleTaskSave(event) {
        const updated = event.detail.draftValues;

        updateTasks({ tasksJson: JSON.stringify(updated) })
        .then(() => {
            this.showToast('Success', 'Tasks updated', 'success');
            this.draftValues = [];
        })
        .catch(error => {
            console.error(error);
            this.showToast('Error', error.body.message, 'error');
        });
    }

    showToast(title, message, variant) {
        this.dispatchEvent(
            new ShowToastEvent({ title, message, variant })
        );
    }


}
import { LightningElement, track, wire } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import createAccount from '@salesforce/apex/CreateClientController.createAccount';
import { getPicklistValues, getObjectInfo } from 'lightning/uiObjectInfoApi';
import { NavigationMixin } from 'lightning/navigation';

// ===== Schema Imports =====
import ACCOUNT_OBJECT from '@salesforce/schema/Account';
import TYPE_FIELD from '@salesforce/schema/Account.Type';
import INDUSTRY_FIELD from '@salesforce/schema/Account.Industry';

import OPPORTUNITY_OBJECT from '@salesforce/schema/Opportunity';
import STAGE_FIELD from '@salesforce/schema/Opportunity.StageName';
import LEADSOURCE_FIELD from '@salesforce/schema/Opportunity.LeadSource';

export default class CreateClientForm extends NavigationMixin(LightningElement) {

    // ===== Account Data =====
    @track numberOfEmployees;
    @track account = {
        MINIMUM_BAL__c: 20,
        Name: '',
        Type: '',
        Industry: '',
        Phone: null,
        Website: null,
        AccountEmail__c: '',
        BillingAddress: {}
    };

    // ===== Contact Data =====
    @track contact = {
        FirstName: '',
        LastName: '',
        Phone: '',
        Email: ''
    };

    // ===== Opportunity Data =====
    @track opportunity = {
        StageName: '',
        CloseDate: null,
        LeadSource: '',
        Description: ''
    };

    // ===== UI State =====
    @track linkedContactName = '';

    // ===== Picklist Options =====
    @track typeOptions = [];
    @track industryOptions = [];
    @track stageOptions = [];
    @track leadSourceOptions = [];

    // ===== Account Picklist Metadata =====
    @wire(getObjectInfo, { objectApiName: ACCOUNT_OBJECT })
    accountInfo;

    @wire(getPicklistValues, { recordTypeId: '$accountInfo.data.defaultRecordTypeId', fieldApiName: TYPE_FIELD })
    typePicklistValues({ data }) {
        if (data) this.typeOptions = data.values.map(item => ({ label: item.label, value: item.value }));
    }

    @wire(getPicklistValues, { recordTypeId: '$accountInfo.data.defaultRecordTypeId', fieldApiName: INDUSTRY_FIELD })
    industryPicklistValues({ data }) {
        if (data) this.industryOptions = data.values.map(item => ({ label: item.label, value: item.value }));
    }

    // ===== Opportunity Picklist Metadata =====
    @wire(getObjectInfo, { objectApiName: OPPORTUNITY_OBJECT })
    opportunityInfo;

    @wire(getPicklistValues, { recordTypeId: '$opportunityInfo.data.defaultRecordTypeId', fieldApiName: STAGE_FIELD })
    stagePicklistValues({ data }) {
        if (data) this.stageOptions = data.values.map(item => ({ label: item.label, value: item.value }));
    }

    @wire(getPicklistValues, { recordTypeId: '$opportunityInfo.data.defaultRecordTypeId', fieldApiName: LEADSOURCE_FIELD })
    leadSourcePicklistValues({ data }) {
        if (data) this.leadSourceOptions = data.values.map(item => ({ label: item.label, value: item.value }));
    }

    // ===== Account Handlers =====
    handleAccountNameChange(event) { this.account.Name = event.target.value; }
    handleAccountTypeChange(event) { this.account.Type = event.target.value; }
    handlePhoneChange(event) { this.account.Phone = event.target.value || null; }
    handleWebsiteChange(event) {
        let value = event.target.value;
        if (value && !/^https?:\/\//i.test(value)) {
            value = 'https://' + value;
        }
        this.account.Website = value;
    }
    handleIndustryChange(event) { this.account.Industry = event.target.value; }
    handleAnnualIncomeChange(event) { this.account.AnnualRevenue = event.target.value; }
    handleEmployeesChange(event) {
        const value = event.target.value;
        this.numberOfEmployees = value ? parseInt(value, 10) : 0;
    }
    handleAccountEmailChange(event) {
        this.account.AccountEmail__c = event.target.value || '';
    }

    // ===== Billing Address Handlers =====
    handleStreetChange(event) { this.account.BillingAddress.street = event.target.value; }
    handleCityChange(event) { this.account.BillingAddress.city = event.target.value; }
    handleStateChange(event) { this.account.BillingAddress.state = event.target.value; }
    handleCountryChange(event) { this.account.BillingAddress.country = event.target.value; }
    handlePincodeChange(event) { this.account.BillingAddress.postalCode = event.target.value; }

    // ===== Contact Handlers =====
    handleContactFirstNameChange(event) { this.contact.FirstName = event.target.value; }
    handleContactLastNameChange(event) { this.contact.LastName = event.target.value; }
    handleContactPhoneChange(event) { this.contact.Phone = event.target.value || null; }
    handleContactEmailChange(event) { this.contact.Email = event.target.value || null; }

    // ===== Opportunity Handlers =====
    handleStageChange(event) { this.opportunity.StageName = event.target.value; }
    handleCloseDateChange(event) { this.opportunity.CloseDate = event.target.value; }
    handleLeadSourceChange(event) { this.opportunity.LeadSource = event.target.value; }
    handleDescriptionChange(event) { this.opportunity.Description = event.target.value; }

    // ===== Cancel =====
    handleCancel() {
        this.account = { MINIMUM_BAL__c: 20, Name: '', Type: '', Industry: '', Phone: null, Website: null, BillingAddress: {} };
        this.contact = { FirstName: '', LastName: '', Phone: '', Email: '' };
        this.opportunity = { StageName: '', CloseDate: null, LeadSource: '', Description: '' };
        this.linkedContactName = '';
        this.template.querySelectorAll('lightning-input, lightning-combobox').forEach(field => field.value = null);
    }

    // ===== Save =====
    handleSave() {
        const includeOpportunity = this.account.Name || this.contact.FirstName || this.contact.LastName;

        if (!this.account.BillingAddress) this.account.BillingAddress = {};
        if (!this.account.BillingAddress.street) this.account.BillingAddress.street = 'Default Street';
        if (!this.account.BillingAddress.city) this.account.BillingAddress.city = 'Default City';
        if (!this.account.BillingAddress.state) this.account.BillingAddress.state = 'Default State';
        if (!this.account.BillingAddress.country) this.account.BillingAddress.country = 'Default Country';
        if (!this.account.BillingAddress.postalCode) this.account.BillingAddress.postalCode = '000000';

        if (!this.account.AccountEmail__c || this.account.AccountEmail__c.trim() === '') {
            this.account.AccountEmail__c = null;
        }

        if (includeOpportunity && this.account.Name) {
            this.opportunity.Name = this.account.Name;
        }

        createAccount({
            acc: this.account,
            con: this.contact,
            numberOfEmployees: this.numberOfEmployees,
            opp: includeOpportunity ? this.opportunity : null
        })
        .then(result => {
            let toastMessage = `Account "${this.account.Name}" created successfully.`;
            if (this.contact.FirstName || this.contact.LastName) {
                toastMessage += ` Contact "${this.contact.FirstName} ${this.contact.LastName}" created.`;
            }
            if (includeOpportunity && this.opportunity.Name) {
                toastMessage += ` Opportunity "${this.opportunity.Name}" created.`;
            }
            if (result.contactRoleId) {
                toastMessage += ` Contact linked to Opportunity successfully! ✅`;
                this.linkedContactName = `${this.contact.FirstName} ${this.contact.LastName}`.trim();
            } else if (includeOpportunity) {
                toastMessage += ` Contact not linked to Opportunity ❌`;
                this.linkedContactName = '';
            }

            this.dispatchEvent(new ShowToastEvent({
                title: 'Success',
                message: toastMessage,
                variant: 'success',
                mode: 'dismissable'
            }));

            // ===== Open Account and Opportunity in new tabs =====
           // ===== Navigate to Account and Opportunity within Lightning =====
// ===== ✅ Open Account beside current page (in Lightning console) =====
if (result.accountId) {
    this[NavigationMixin.Navigate]({
        type: 'standard__recordPage',
        attributes: {
            recordId: result.accountId,
            objectApiName: 'Account',
            actionName: 'view'
        }
    });
}




            this.handleCancel();
            this.numberOfEmployees = null;
            this.template.querySelectorAll('lightning-input').forEach(f => f.value = '');
        })
        .catch(error => {
            this.dispatchEvent(new ShowToastEvent({
                title: 'Error',
                message: error.body?.message || 'Unknown error occurred',
                variant: 'error',
                mode: 'sticky'
            }));
        });
    }
}
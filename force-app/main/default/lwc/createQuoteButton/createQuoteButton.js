import { LightningElement, api, track, wire } from 'lwc';
import { createRecord } from 'lightning/uiRecordApi';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { NavigationMixin } from 'lightning/navigation';

import getOpportunityContact from '@salesforce/apex/OpportunityContactService.getOpportunityContact';
import getLineItemsByOpportunity from '@salesforce/apex/CQLIService.getLineItemsByOpportunity';
import getLineItemsByQuote from '@salesforce/apex/CQLIService.getLineItemsByQuote';
import QUOTE_OBJECT from '@salesforce/schema/Quote';

import { getObjectInfo, getPicklistValues } from 'lightning/uiObjectInfoApi';
import CurrencyField from '@salesforce/schema/Quote.Currency__c';
import StatusField from '@salesforce/schema/Quote.Status__c';
import DispatchField from '@salesforce/schema/Quote.Dispatch_Through__c';
import DeliveryTermsField from '@salesforce/schema/Quote.Delivery_Terms__c';
import PaymentTermsField from '@salesforce/schema/Quote.Payment_Terms__c';
import UOMField from '@salesforce/schema/CQuotation_Line_Items__c.UOM__c';
import DiscountTypeField from '@salesforce/schema/CQuotation_Line_Items__c.DiscountType__c';

export default class CreateQuoteButton extends NavigationMixin(LightningElement) {
    @api recordId;
    @track contactData;
    @track error;

    @track quoteFields = {
        Name: '',
        QuoteDate__c: '',
        QuoteValidDate__c: '',
        Dispatch_Through__c: '',
        Currency__c: '',
        Buyer_s_Ref__c: '',
        Status__c: 'Draft',
        Billing_Address__c: '',
        Shipping_Address__c: '',
        Payment_Terms__c: '',
        Delivery_Terms__c: '',
        Remarks__c: ''
    };

    @track currencyOptions = [];
    @track statusOptions = [];
    @track dispatchOptions = [];
    @track deliveryTermsOptions = [];
    @track paymentTermsOptions = [];
    @track uomOptions = [];
    @track discountTypeOptions = [];

    @track quoteLineItems = [];
    @track lineItemsMessage = 'Loading...';
    @track lineItemsError;

    // Load Opportunity Contact
    @wire(getOpportunityContact, { opportunityId: '$recordId' })
    wiredContact({ error, data }) {
        if (data) {
            this.contactData = data;
            this.error = undefined;

            // Auto-fill Dispatch Through if you want default from contact/opportunity
            if (!this.quoteFields.Dispatch_Through__c && data.DefaultDispatch__c) {
                this.quoteFields.Dispatch_Through__c = data.DefaultDispatch__c;
            }
        } else if (error) {
            this.error = error;
            this.contactData = undefined;
        }
    }

    // Load Opportunity Line Items
    @wire(getLineItemsByOpportunity, { opportunityId: '$recordId' })
    wiredLineItems({ error, data }) {
        if (data && data.length > 0) {
            this.mapLineItems(data);
            this.lineItemsMessage = '';
        } else {
            this.quoteLineItems = [];
            this.lineItemsMessage = 'No line items found for this Opportunity';
        }
        if (error) this.lineItemsMessage = 'Error loading line items';
    }

    // Map line items to include ShortProductId
    mapLineItems(data) {
        this.quoteLineItems = data.map((item, index) => ({
            Id: item.Id,
            SNo: index + 1,
            ProductId: item.Product__c,
            ProductName: item.Product__r?.Name || item.Product__c,
            ShortProductId: item.Product__c ? item.Product__c.substring(0, 5) : '', 
            Category__c: item.Category__c,
            Description__c: item.Description__c,
            UOM: item.UOM__c,
            Quantity: item.Quantity__c,
            UnitPrice: item.Unit_Price__c,
            GST: item.GST__c,
            DiscountType: item.DiscountType__c,
            DiscountValue: item.Discount_Value__c
        }));
    }

    // Quote metadata & picklists
    @wire(getObjectInfo, { objectApiName: QUOTE_OBJECT }) quoteMetadata;

    @wire(getPicklistValues, { recordTypeId: '$quoteMetadata.data.defaultRecordTypeId', fieldApiName: CurrencyField })
    wiredCurrency({ data }) { if (data) this.currencyOptions = data.values; }

    @wire(getPicklistValues, { recordTypeId: '$quoteMetadata.data.defaultRecordTypeId', fieldApiName: StatusField })
    wiredStatus({ data }) { if (data) this.statusOptions = data.values; }

    @wire(getPicklistValues, { recordTypeId: '$quoteMetadata.data.defaultRecordTypeId', fieldApiName: DispatchField })
    wiredDispatch({ data }) { if (data) this.dispatchOptions = data.values; }

    @wire(getPicklistValues, { recordTypeId: '$quoteMetadata.data.defaultRecordTypeId', fieldApiName: DeliveryTermsField })
    wiredDeliveryTerms({ data }) { if (data) this.deliveryTermsOptions = data.values; }

    @wire(getPicklistValues, { recordTypeId: '$quoteMetadata.data.defaultRecordTypeId', fieldApiName: PaymentTermsField })
    wiredPaymentTerms({ data }) { if (data) this.paymentTermsOptions = data.values; }

    @wire(getPicklistValues, { recordTypeId: '$quoteMetadata.data.defaultRecordTypeId', fieldApiName: UOMField })
    wiredUOM({ data }) { if (data) this.uomOptions = data.values; }

    @wire(getPicklistValues, { recordTypeId: '$quoteMetadata.data.defaultRecordTypeId', fieldApiName: DiscountTypeField })
    wiredDiscountType({ data }) { if (data) this.discountTypeOptions = data.values; }

    handleChange(event) {
        const labelMap = {
            'Quote Date': 'QuoteDate__c',
            'Quote Valid Date': 'QuoteValidDate__c',
            'Dispatch Through': 'Dispatch_Through__c',
            'Currency': 'Currency__c',
            "Buyer's Ref": 'Buyer_s_Ref__c',
            'Status': 'Status__c',
            'Billing Address': 'Billing_Address__c',
            'Shipping Address': 'Shipping_Address__c',
            'Payment Terms': 'Payment_Terms__c',
            'Delivery Terms': 'Delivery_Terms__c',
            'Remarks': 'Remarks__c'
        };
        const field = labelMap[event.target.label];
        if (field) this.quoteFields[field] = event.target.value;
    }

    handleLineItemChange(event) {
        const lineItemId = event.target.dataset.id;
        const field = event.target.dataset.field;
        let value = event.target.value;

        if (['Quantity', 'UnitPrice', 'GST', 'DiscountValue'].includes(field)) {
            value = parseFloat(value);
        }

        this.quoteLineItems = this.quoteLineItems.map(item => {
            if(item.Id === lineItemId) return { ...item, [field]: value };
            return item;
        });
    }

    handleSubmit() {
        // Auto-generate Quote Name
        if (!this.quoteFields.Name) {
            this.quoteFields.Name = this.contactData?.OpportunityName
                ? `Quote for ${this.contactData.OpportunityName}`
                : `New Quote ${new Date().getTime()}`;
        }

        const fields = {
            Name: this.quoteFields.Name,
            QuoteDate__c: this.quoteFields.QuoteDate__c,
            QuoteValidDate__c: this.quoteFields.QuoteValidDate__c,
            Status__c: this.quoteFields.Status__c || 'Draft',
            OpportunityId: this.recordId,
        };

        // Add optional picklist and text fields
        ['Dispatch_Through__c', 'Currency__c', 'Payment_Terms__c', 'Delivery_Terms__c', 'Billing_Address__c', 'Shipping_Address__c', 'Remarks__c']
            .forEach(f => { if (this.quoteFields[f]) fields[f] = this.quoteFields[f]; });

        // Include Contact
        if (this.contactData?.ContactId) {
            fields.ContactId = this.contactData.ContactId;
        }

        createRecord({ apiName: QUOTE_OBJECT.objectApiName, fields })
            .then(result => {
                const quoteId = result.id;
                this.dispatchEvent(new ShowToastEvent({ title: 'Success', message: 'Quote created successfully!', variant: 'success' }));
                this.loadLineItemsByQuote(quoteId);
                this[NavigationMixin.Navigate]({ type: 'standard__recordPage', attributes: { recordId: quoteId, objectApiName: 'Quote', actionName: 'view' } });
            })
            .catch(error => {
                const message = error.body?.message || 'Error creating Quote. Check required fields and picklist values.';
                this.dispatchEvent(new ShowToastEvent({ title: 'Error', message, variant: 'error' }));
            });
    }

    loadLineItemsByQuote(quoteId) {
        getLineItemsByQuote({ quoteId })
            .then(result => {
                if (result && result.length > 0) {
                    this.mapLineItems(result);
                    this.lineItemsMessage = '';
                } else {
                    this.quoteLineItems = [];
                    this.lineItemsMessage = 'No line items for this Quote';
                }
                this.lineItemsError = undefined;
            })
            .catch(error => {
                this.lineItemsError = error;
                this.lineItemsMessage = 'Error loading line items';
                this.quoteLineItems = [];
            });
    }

    handleNavigateToProduct(event) {
        const productId = event.target.dataset.id;
        if (productId) {
            this[NavigationMixin.Navigate]({ type: 'standard__recordPage', attributes: { recordId: productId, objectApiName: 'Product2', actionName: 'view' } });
        }
    }

 handleClose() {
    // Go back to the previous page
    window.history.back();
}


}
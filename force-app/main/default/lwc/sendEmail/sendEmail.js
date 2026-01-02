import { LightningElement, api, wire, track } from 'lwc';
import getContactDetails from '@salesforce/apex/QuoteContactEmailController.getContactDetails';
import getQuotePdfUrl from '@salesforce/apex/QuoteContactEmailController.getQuotePdfUrl';
import sendQuoteEmail from '@salesforce/apex/QuoteContactEmailController.sendQuoteEmail';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { CloseActionScreenEvent } from 'lightning/actions';

export default class QuoteEmailPopup extends LightningElement {
    @api recordId;
    @track contactEmail;
    @track quotePdfUrl;
    @track error;
    @track toEmails = [];
    @track ccEmails = [];
    @track toEmailInput = '';
    @track ccEmailInput = '';
    @track isSending = false;

    @track suggestedCcEmail = 'nileshburadkar143@gmail.com';
    subject = 'Please Find Your Best Quotation Here';
    emailBody = '';

    // Fetch Contact email
    @wire(getContactDetails, { recordId: '$recordId' })
    wiredContact({ data, error }) {
        if (data) {
            this.contactEmail = data?.Email;
        } else if (error) {
            this.error = error.body?.message || JSON.stringify(error);
        }
    }

    // Fetch PDF URL
    @wire(getQuotePdfUrl, { recordId: '$recordId' })
    wiredPdfUrl({ data, error }) {
        if (data) {
            this.quotePdfUrl = data;
        } else if (error) {
            this.error = error.body?.message || JSON.stringify(error);
        }
    }

    connectedCallback() {
        this.emailBody = `Dear Valued Partner,<br>
Greetings of the Day!<br>
Please find our detailed proposal attached for your review.<br><br>
Best Regards`;
    }

    // Email validation
    validateEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    }

    // TO Field Logic
    handleToInputChange(event) {
        this.toEmailInput = event.target.value;
    }

    handleToInputKeyDown(event) {
        if (event.key === 'Enter') {
            event.preventDefault();
            const email = this.toEmailInput.trim();
            if (email && this.validateEmail(email) && !this.toEmails.includes(email)) {
                this.toEmails = [...this.toEmails, email];
            }
            this.toEmailInput = '';
        } else if (event.key === 'Backspace' && !this.toEmailInput) {
            this.toEmails.pop();
            this.toEmails = [...this.toEmails];
        }
    }

    removeToEmail(event) {
        const emailToRemove = event?.target?.label;
        if (emailToRemove) {
            this.toEmails = this.toEmails.filter(email => email !== emailToRemove);
        }
    }

    useSuggestedEmail() {
        if (this.contactEmail && !this.toEmails.includes(this.contactEmail)) {
            this.toEmails = [...this.toEmails, this.contactEmail];
            this.contactEmail = null;
        }
    }

    // CC Field Logic
    handleCcInputChange(event) {
        this.ccEmailInput = event.target.value;
    }

    handleCcInputKeyDown(event) {
        if (event.key === 'Enter') {
            event.preventDefault();
            const email = this.ccEmailInput.trim();
            if (email && this.validateEmail(email) && !this.ccEmails.includes(email)) {
                this.ccEmails = [...this.ccEmails, email];
            }
            this.ccEmailInput = '';
        } else if (event.key === 'Backspace' && !this.ccEmailInput) {
            this.ccEmails.pop();
            this.ccEmails = [...this.ccEmails];
        }
    }

    removeCcEmail(event) {
        const emailToRemove = event?.target?.label;
        if (emailToRemove) {
            this.ccEmails = this.ccEmails.filter(email => email !== emailToRemove);
        }
    }

    useSuggestedCcEmail() {
        if (this.suggestedCcEmail && !this.ccEmails.includes(this.suggestedCcEmail)) {
            this.ccEmails = [...this.ccEmails, this.suggestedCcEmail];
            this.suggestedCcEmail = null;
        }
    }

    // Subject & Body
    handleSubjectChange(event) {
        this.subject = event.target.value;
    }

    handleBodyChange(event) {
        this.emailBody = event.target.value;
    }

    // ✉️ Send Email
    handleSend() {
        const toInput = this.template.querySelector('.to-input');

        // Validation: Require at least one "To" email
        if (this.toEmails.length === 0) {
            if (toInput) {
                toInput.setCustomValidity('Please enter at least one recipient in the To field.');
                toInput.reportValidity();
            }
            this.showToast('Missing To Address', 'Please enter at least one recipient in the To field.', 'error');
            return;
        }

        if (toInput) {
            toInput.setCustomValidity('');
            toInput.reportValidity();
        }

        const toAddresses = this.toEmails.join(',');
        const ccAddresses = this.ccEmails.join(',');

        console.log('📤 Preparing to send Quote Email...');
        console.log('📄 Quote ID:', this.recordId);
        console.log('📧 To:', toAddresses);
        console.log('📧 CC:', ccAddresses);
        console.log('📝 Subject:', this.subject);

        this.isSending = true;

        sendQuoteEmail({
            toAddresses,
            ccAddresses,
            subject: this.subject,
            body: this.emailBody,
            quoteId: this.recordId
        })
            .then(result => {
                console.log('✅ Apex Response:', JSON.stringify(result));
                if (result.status === 'success') {
                    this.showToast('Success', result.message, 'success');
                    this.dispatchEvent(new CloseActionScreenEvent());
                } else {
                    this.showToast('Error', result.message, 'error');
                }
            })
            .catch(error => {
                console.error('❌ Apex Error:', error);
                this.showToast('Error', error.body?.message || 'Error sending email.', 'error');
            })
            .finally(() => {
                this.isSending = false;
            });
    }

    // 🧱 Toast Helper
    showToast(title, message, variant) {
        this.dispatchEvent(new ShowToastEvent({ title, message, variant }));
    }

    handleCancel() {
        this.dispatchEvent(new CloseActionScreenEvent());
    }
}
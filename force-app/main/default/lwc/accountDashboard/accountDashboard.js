import { LightningElement, track } from 'lwc';

export default class SimpleFeedback extends LightningElement {
    @track name = '';
    @track message = '';
    @track submitted = false;

   handleInputChange(event) {
    try {
        const field = event.target.name;
        const value = event.target.value;

        console.log('Input Change → field:', field, 'value:', value);

        if (field === 'name') this.name = value;
        else if (field === 'message') this.message = value;
        else console.warn('Unhandled field:', field);
    } catch (error) {
        console.error('⚠️ handleInputChange error:', error);
    }
}

    handleSubmit() {
        if (this.name && this.message) {
            this.submitted = true;
        }
    }
}
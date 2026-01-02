import { LightningElement, track } from 'lwc';

export default class QuotePopup extends LightningElement {
    @track showPopup = true;

    handleOpen() {
        this.showPopup = true;
    }

    handleClose() {
        this.showPopup = false;
    }
}
import { LightningElement, track } from 'lwc';

export default class Counter extends LightningElement {
    @track count = 0;

    increaseCount() {
        this.count++;
    }

    decreaseCount() {
        this.count--;
    }
}
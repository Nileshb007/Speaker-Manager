import { LightningElement } from 'lwc';

export default class EventHandlingExample extends LightningElement {
    handleClick(event) {
        alert('Button clicked!');
    }

    handleChange(event) {
        alert('You entered: ' + event.target.value);
    }
}
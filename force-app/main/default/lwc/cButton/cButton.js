// createClientLauncher.js
import { LightningElement } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';

export default class CreateClientLauncher extends NavigationMixin(LightningElement) {
    handleClick() {
        this[NavigationMixin.Navigate]({
            type: 'standard__component',
            attributes: {
                componentName: 'c__CreateClientForm' // Your full form component
            }
        });
    }
}
import { LightningElement } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent'; // ✅ Capital 'S' in ShowToastEvent

export default class MyNewProject extends LightningElement {


    mytitle = 'NiluBhai';

    handleclick() {
        window.alert("Hello Salesforce");
        this.showToast(this.mytitle);
    }

    showToast(firstFucntionArgument) {
        const event = new ShowToastEvent({ // ✅ Capital 'S' in ShowToastEvent
            title: 'firstFucntionArgument',
            message: 'Toast Ready',
            variant: 'error'
        });

        this.dispatchEvent(event);
    }
}
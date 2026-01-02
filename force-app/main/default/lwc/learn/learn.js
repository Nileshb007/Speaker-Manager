import { LightningElement,track,wire } from 'lwc';

export default class Learn extends LightningElement {
    @track message;
    
    handleChange(event){
        this.message=event.target.value;
    }

}
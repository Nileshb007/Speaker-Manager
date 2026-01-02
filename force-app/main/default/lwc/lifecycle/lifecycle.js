import { LightningElement, track} from 'lwc';
import hooksList from '@salesforce/apex/lifecycle.hooksList';

export default class Lifecycle extends LightningElement {

@track message = 'hello world';
columns = [
    { label: 'Name', fieldName: 'Name' },
    { label: 'Industry', fieldName: 'Industry' },
    { label: 'Phone', fieldName: 'Phone' }
];



constructor(){
    super();
    console.log('constructor');
}

connectedCallback(){
    console.log('connected callback');
    this.message = 'connected callback';

     hooksList()
            .then(result => {
                console.log('✅ Accounts retrieved:', result);
                this.accounts = result;
                this.message = 'Accounts fetched successfully!';
            })
            .catch(error => {
                console.error('❌ Error fetching accounts:', error);
                this.error = error;
                this.message = 'Failed to fetch accounts.';
            });
}

renderedCallback(){
    console.log('rendered callback');

}

disconnectedCallback(){
    console.log('disconnected callback');
}

}
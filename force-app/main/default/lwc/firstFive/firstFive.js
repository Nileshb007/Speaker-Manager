import { LightningElement, wire,track} from 'lwc';
import getContacts from '@salesforce/apex/AccessContact.getContacts';
import {refreshApex} from '@salesforce/apex';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

export default class FirstFive extends LightningElement {

     contacts;
     searchKey = '';

 @wire(getContacts, { searchKey: '$searchKey' })
    wiredContacts({data,error}){
        if(data){
            this.contacts=data;
                }
        else if(error){
            console.log('no data for contacts found');
        }
    }

    handleSearch(event){
        this.searchKey=event.target.value;
    }

    SearchButton() {
    searchContacts({ searchKey: this.searchKey })
        .then(result => {
            this.contacts = result;
        })
        .catch(error => {
            console.error('Search error:', error);
        });
}

handleCreateSuccess(event){
    this.dispatchEvent(
        new ShowToastEvent({
            title: 'Success',
            message: 'Contact created successfully',
            variant: 'success'
        })
    );
    return refreshApex(this.wiredContacts);
}
 }
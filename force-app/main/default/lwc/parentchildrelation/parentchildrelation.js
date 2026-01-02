import { LightningElement, wire, track } from 'lwc';
import getAccounts from '@salesforce/apex/OppHdl.getAccounts';
import updateAccountName from '@salesforce/apex/OppHdl.updateAccountName';

export default class ParentAccountManager extends LightningElement {
    @track accounts;
    @track selectedAccount;
    @track selectedAccountId;

    @wire(getAccounts)
    wiredAccounts({ data, error }) {
        if (data) {
            this.accounts = data;
        } else if (error) {
            console.error(error);
        }
    }

    get accountOptions() {
        return this.accounts
            ? this.accounts.map(acc => ({ label: acc.Name, value: acc.Id }))
            : [];
    }

    handleAccountChange(event) {
        this.selectedAccountId = event.detail.value;
        this.selectedAccount = this.accounts.find(acc => acc.Id === this.selectedAccountId);
    }

    async handleAccountUpdate(event) {
        const { accId, newName } = event.detail;
        try {
            await updateAccountName({ accId, newName });
            alert('✅ Account updated successfully!');
        } catch (error) {
            console.error('Error updating account:', error);
        }
    }
}
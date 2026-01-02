import { LightningElement, api } from 'lwc';

export default class Pagination extends LightningElement {

    // page number coming from parent
    @api page = 1;

    // total records coming from parent
    @api total = 0;

    // how many records per page we use (default = 10)
    pageSize = 10;

    // calculate if previous button should be disabled
    get isFirstPage() {
        return this.page <= 1; // when page is 1, previous is disabled
    }

    // calculate if next button should be disabled
    get isLastPage() {
        return this.page >= Math.ceil(this.total / this.pageSize); 
        // last page reached → disable next
    }

    // user clicked previous
    prevPage() {
        this.dispatchEvent(new CustomEvent('previous'));
        // sending event to parent that previous button clicked
    }

    // user clicked next
    nextPage() {
        this.dispatchEvent(new CustomEvent('next'));
        // sending event to parent that next button clicked
    }
}
import { LightningElement, track } from 'lwc';

export default class EditProducts extends LightningElement {
    @track savedProducts = [];
    @track message = '';

    connectedCallback() {
        const storedProducts = localStorage.getItem('products');
        if (storedProducts) {
            this.savedProducts = JSON.parse(storedProducts);
        }
    }

    handleChange(event) {
        const field = event.target.dataset.id;
        const key = event.target.dataset.key;

        this.savedProducts = this.savedProducts.map(prod => {
            if (prod.key === key) {
                return { ...prod, [field]: event.target.value };
            }
            return prod;
        });
    }

    saveAllChanges() {
        localStorage.setItem('products', JSON.stringify(this.savedProducts));
        this.message = 'All changes saved successfully!';
    }
}
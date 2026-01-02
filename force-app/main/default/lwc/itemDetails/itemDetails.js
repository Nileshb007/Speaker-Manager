import { LightningElement, track, wire } from 'lwc';
import saveProduct from '@salesforce/apex/ProductController.saveProduct';
import getProducts from '@salesforce/apex/ProductController.getProducts';

export default class ProductFormSimple extends LightningElement {
    @track category = '';
    @track subcategory = '';
    @track description = '';
    @track price = '';
    @track message = '';
    @track products = []; // store fetched products
    @track selectedProduct = null;

    @wire(getProducts)
    wiredProducts({ data, error }) {
        if (data) {
            this.products = data;
        } else if (error) {
            this.message = 'Error fetching products';
        }
    }

    handleChange(event) {
        this[event.target.dataset.id] = event.target.value;
    }

    saveProduct() {
        saveProduct({
            category: this.category,
            subcategory: this.subcategory,
            description: this.description,
            price: parseFloat(this.price)
        })
        .then(result => {
            this.message = 'Product saved!';
            this.category = '';
            this.subcategory = '';
            this.description = '';
            this.price = '';

            // Refresh products list
            return getProducts();
        })
        .then(data => {
            this.products = data;
        })
        .catch(error => {
            this.message = 'Error: ' + error.body.message;
        });
    }

    handleSelectProduct(event) {
        const productId = event.target.value;
        this.selectedProduct = this.products.find(p => p.Id === productId);
    }
}
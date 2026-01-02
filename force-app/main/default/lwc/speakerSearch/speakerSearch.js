import { LightningElement, track,wire} from 'lwc';
import searchSpeakers from '@salesforce/apex/SpeakerManagerController.searchSpeakers';
import getBookings from '@salesforce/apex/SpeakerManagerController.getBookings';

export default class SpeakerSearch extends LightningElement {

    name;
    speciality;
    @track speakers = [];

    options = [
        { label: 'Apex', value: 'Apex' },
        { label: 'LWC', value: 'LWC' },
        { label: 'Integrations', value: 'Integrations' },
        { label: 'Architecture', value: 'Architecture' }
    ];

    handleName(event) {
        this.name = event.target.value;
    }

    handleSpeciality(event) {
        this.speciality = event.target.value;
    }

    searchSpeakers() {
        searchSpeakers({
            name: this.name,
            speciality: this.speciality
        }).then(result => {
            this.speakers = result;
        });
    }

    // testing data

      bookings = [];

    columns = [
        { label: 'Speaker', fieldName: 'speakerName' },
        { label: 'Speciality', fieldName: 'speciality' },
        { label: 'Session Title', fieldName: 'sessionTitle' },
        { label: 'Session Date', fieldName: 'sessionDate', type: 'date' }
    ];

    @wire(getBookings)
    wiredBookings({ data, error }) {
        if (data) {
            this.bookings = data.map(row => ({
                Id: row.Id,
                speakerName: row.Speaker__r.Name,
                speciality: row.Speaker__r.Speciality__c,
                sessionTitle: row.Session__r.Title__c,
                sessionDate: row.Session__r.Session_Date__c
            }));
        } else if (error) {
            console.error(error);
        }
    }
}
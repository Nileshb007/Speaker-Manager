import { LightningElement, track } from 'lwc';

export default class TodoApp extends LightningElement {
    @track tasks = [];      // reactive array of tasks
    newTask = '';           // reactive property for input

    // handle input change
    handleInputChange(event) {
        this.newTask = event.target.value;
    }

    // add task
    addTask() {
        if(this.newTask.trim() !== '') {
            this.tasks = [...this.tasks, { id: Date.now(), name: this.newTask, done: false }];
            this.newTask = '';  // clear input
        }
    }

    // mark task as done
    toggleDone(event) {
        const taskId = parseInt(event.target.dataset.id);
        this.tasks = this.tasks.map(task => {
            if(task.id === taskId) task.done = !task.done;
            return task;
        });
    }

    // delete task
    deleteTask(event) {
        const taskId = parseInt(event.target.dataset.id);
        this.tasks = this.tasks.filter(task => task.id !== taskId);
    }
}
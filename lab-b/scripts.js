document.todo = {
  tasks: [],
  phrase: '',
  editedIndex: -1,
  container: document.getElementById('tasks-container'),

  load: function() {
    const saved = localStorage.getItem('tasks');
    if (saved) {
      this.tasks = JSON.parse(saved);
    }
  },

  save: function() {
    localStorage.setItem('tasks', JSON.stringify(this.tasks));
  },

  validate: function(text, date) {
    if (text.length < 3 || text.length > 255) {
      alert('Zadanie musi mieć od 3 do 255 znaków.');
      return false;
    }
    if (date !== '' && new Date(date) <= new Date()) {
      alert('Data musi być pusta albo w przyszłości.');
      return false;
    }
    return true;
  },

  add: function(text, date) {
    if (!this.validate(text, date)) {
      return false;
    }
    this.tasks.push({text: text, date: date});
    this.save();
    this.draw();
    return true;
  },

  addFromForm: function() {
    const textInput = document.getElementById('new-text');
    const dateInput = document.getElementById('new-date');

    if (this.add(textInput.value, dateInput.value)) {
      textInput.value = '';
      dateInput.value = '';
    }
  },

  remove: function(index) {
    this.tasks.splice(index, 1);
    this.editedIndex = -1;
    this.save();
    this.draw();
  },

  edit: function(index, text, date) {
    if (!this.validate(text, date)) {
      return false;
    }
    this.tasks[index].text = text;
    this.tasks[index].date = date;
    this.save();
    return true;
  },

  startEdit: function(index) {
    if (this.editedIndex !== -1) {
      this.finishEdit();
    }
    this.editedIndex = index;
    this.draw();
  },

  finishEdit: function() {
    const text = this.container.querySelector('#edit-text').value;
    const date = this.container.querySelector('#edit-date').value;

    this.edit(this.editedIndex, text, date);
    this.editedIndex = -1;
    this.draw();
  },

  getFilteredTasks: function() {
    if (this.phrase.length < 2) {
      return this.tasks;
    }
    return this.tasks.filter((task) => task.text.toLowerCase().includes(this.phrase.toLowerCase()));
  },

  highlight: function(text) {
    if (this.phrase.length < 2) {
      return text;
    }
    return text.replace(new RegExp(this.phrase, 'gi'), '<mark>$&</mark>');
  },

  draw: function() {
    this.container.innerHTML = '';

    const ul = document.createElement('ul');

    for (const task of this.getFilteredTasks()) {
      const index = this.tasks.indexOf(task);
      const li = document.createElement('li');

      if (index === this.editedIndex) {
        const textInput = document.createElement('input');
        textInput.type = 'text';
        textInput.id = 'edit-text';
        textInput.className = 'task-text';
        textInput.value = task.text;
        li.appendChild(textInput);

        const dateInput = document.createElement('input');
        dateInput.type = 'datetime-local';
        dateInput.id = 'edit-date';
        dateInput.className = 'task-date';
        dateInput.value = task.date;
        li.appendChild(dateInput);

        li.addEventListener('click', (event) => {
          event.stopPropagation();
        });
      } else {
        const textSpan = document.createElement('span');
        textSpan.className = 'task-text';
        textSpan.innerHTML = this.highlight(task.text);
        li.appendChild(textSpan);

        const dateSpan = document.createElement('span');
        dateSpan.className = 'task-date';
        dateSpan.innerText = task.date.replace('T', ' ');
        li.appendChild(dateSpan);

        li.addEventListener('click', (event) => {
          event.stopPropagation();
          this.startEdit(index);
        });
      }

      const deleteButton = document.createElement('button');
      deleteButton.className = 'task-delete';
      deleteButton.title = 'Usuń';
      deleteButton.innerText = '🗑';
      deleteButton.addEventListener('click', (event) => {
        event.stopPropagation();
        this.remove(index);
      });
      li.appendChild(deleteButton);

      ul.appendChild(li);
    }

    this.container.appendChild(ul);
  },
};

document.getElementById('search').addEventListener('input', function() {
  document.todo.phrase = this.value;
  document.todo.draw();
});

document.addEventListener('click', function() {
  if (document.todo.editedIndex !== -1) {
    document.todo.finishEdit();
  }
});

document.todo.load();
document.todo.draw();

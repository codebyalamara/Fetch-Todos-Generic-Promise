const cl = console.log;

const BASE_URL = `https://jsonplaceholder.typicode.com`;
const TODO_URL = `${BASE_URL}/todos`;

const postForm = document.getElementById('postForm');
const titleControl = document.getElementById('title');
const userIdControl = document.getElementById('userId');
const completedControl = document.getElementById('completed');

const addPostBtn = document.getElementById('addPostBtn');
const updatePostBtn = document.getElementById('updatePostBtn');

const spinner = document.getElementById('spinner');

let todoArr = [];

function snackbar(msg, icon) {
    Swal.fire({
        title: msg,
        icon: icon,
        timer: 3000,
        showConfirmButton: false
    });
}

function getConfirmation(msg) {
    return Swal.fire({
        title: msg,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes',
        cancelButtonText: 'Cancel'
    });
}

function makeApiCall(methodName, apiUrl, body = null) {

    const options = {
        method: methodName,
        headers: {
            'Content-Type': 'application/json'
        }
    };

    if (body) {
        options.body = JSON.stringify(body);
    }

    return fetch(apiUrl, options)
        .then(res => {

            if (!res.ok) {
                throw new Error(res.status);
            }

            if (methodName === 'DELETE') {
                return {};
            }

            return res.json();
        })
}

function createTodoCards(arr) {

    const postContainer = document.getElementById('postContainer');

    let result = '';

    arr.forEach(todo => {

        result += `
            <div class="col-md-3 mb-3" id="${todo.id}">

                <div class="card post-card h-100">

                    <div class="card-header">
                        <h3>${todo.title}</h3>
                    </div>

                    <div class="card-body">

                        <p>
                            User Id : ${todo.userId}
                        </p>

                        <span class="badge ${todo.completed ? 'badge-success' : 'badge-warning'}">
                            ${todo.completed ? 'Completed' : 'Pending'}
                        </span>

                    </div>

                    <div class="card-footer d-flex justify-content-between">

                        <button
                            onclick="onEdit(this)"
                            class="btn btn-sm btn-outline-info">
                            Edit
                        </button>

                        <button
                            onclick="onRemove(this)"
                            class="btn btn-sm btn-outline-danger">
                            Remove
                        </button>

                    </div>

                </div>

            </div>
        `;
    });

    postContainer.innerHTML = result;
}

function createSingleCard(todo){

    const col = document.createElement('div');

    col.className = 'col-md-3 mb-3';

    col.id = todo.id;

    col.innerHTML = `
        <div class="card post-card h-100">

            <div class="card-header">
                <h3>${todo.title}</h3>
            </div>

            <div class="card-body">

                <p>User Id : ${todo.userId}</p>

                <span class="badge ${todo.completed ? 'badge-success' : 'badge-warning'}">
                    ${todo.completed ? 'Completed' : 'Pending'}
                </span>

            </div>

            <div class="card-footer d-flex justify-content-between">

                <button
                    onclick="onEdit(this)"
                    class="btn btn-sm btn-outline-info">
                    Edit
                </button>

                <button
                    onclick="onRemove(this)"
                    class="btn btn-sm btn-outline-danger">
                    Remove
                </button>

            </div>

        </div>
    `;

    document.getElementById('postContainer').prepend(col);
}

function init(){

    spinner.classList.remove('d-none');

    makeApiCall('GET', TODO_URL)

        .then(res => {

            todoArr = res;

            createTodoCards(todoArr);

        })

        .catch(err => {

            snackbar(err.message,'error');

        })

        .finally(()=>{

            spinner.classList.add('d-none');

        })
}

init();

function onPostAdd(e){

    e.preventDefault();

    if(titleControl.value.trim()==='' || userIdControl.value===''){

        snackbar('All fields are required','error');

        return;
    }

    const newTodo={

        title:titleControl.value,

        completed:completedControl.checked,

        userId:userIdControl.value

    };

    spinner.classList.remove('d-none');

    makeApiCall('POST',TODO_URL,newTodo)

        .then(res=>{

            createSingleCard(res);

            snackbar('Todo Added Successfully','success');

            postForm.reset();

        })

        .catch(err=>{

            snackbar(err.message,'error');

        })

        .finally(()=>{

            spinner.classList.add('d-none');

        })
}


function onEdit(ele) {

    const EDIT_ID = ele.closest('.col-md-3').id;

    localStorage.setItem('EDIT_ID', EDIT_ID);

    const EDIT_URL = `${TODO_URL}/${EDIT_ID}`;

    spinner.classList.remove('d-none');

    makeApiCall('GET', EDIT_URL)

        .then(res => {

            titleControl.value = res.title;

            userIdControl.value = res.userId;

            completedControl.checked = res.completed;

            addPostBtn.classList.add('d-none');

            updatePostBtn.classList.remove('d-none');

            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });

        })

        .catch(err => {

            snackbar(err.message, 'error');

        })

        .finally(() => {

            spinner.classList.add('d-none');

        });
}

function onPostUpdate() {

    const UPDATE_ID = localStorage.getItem('EDIT_ID');

    if (!UPDATE_ID) {

        snackbar('Please select todo to update', 'error');

        return;
    }

    const UPDATE_URL = `${TODO_URL}/${UPDATE_ID}`;

    const UPDATED_OBJ = {

        title: titleControl.value,

        completed: completedControl.checked,

        userId: userIdControl.value,

        id: UPDATE_ID
    };

    spinner.classList.remove('d-none');

    makeApiCall('PATCH', UPDATE_URL, UPDATED_OBJ)

        .then(res => {

            const col = document.getElementById(UPDATE_ID);

            col.querySelector('.card-header h3').innerHTML = res.title;

            col.querySelector('.card-body p').innerHTML =
                `User Id : ${res.userId}`;

            const badge = col.querySelector('.badge');

            badge.className =
                `badge ${res.completed ? 'badge-success' : 'badge-warning'}`;

            badge.innerHTML =
                res.completed ? 'Completed' : 'Pending';

            snackbar('Todo Updated Successfully', 'success');

            addPostBtn.classList.remove('d-none');

            updatePostBtn.classList.add('d-none');

            postForm.reset();

            completedControl.checked = false;

            localStorage.removeItem('EDIT_ID');

            col.scrollIntoView({

                behavior: 'smooth',

                block: 'center'

            });

        })

        .catch(err => {

            snackbar(err.message, 'error');

        })

        .finally(() => {

            spinner.classList.add('d-none');

        });
}

function onRemove(ele) {

    const REMOVE_ID = ele.closest('.col-md-3').id;

    getConfirmation(`Are you sure you want to remove Todo ${REMOVE_ID}?`)

        .then(confirm => {

            if (confirm.isConfirmed) {

                const REMOVE_URL = `${TODO_URL}/${REMOVE_ID}`;

                spinner.classList.remove('d-none');

                makeApiCall('DELETE', REMOVE_URL)

                    .then(() => {

                        ele.closest('.col-md-3').remove();

                        snackbar('Todo Removed Successfully', 'success');

                    })

                    .catch(err => {

                        snackbar(err.message, 'error');

                    })

                    .finally(() => {

                        spinner.classList.add('d-none');

                    });
            }
        });
}

postForm.addEventListener('submit', onPostAdd);

updatePostBtn.addEventListener('click', onPostUpdate);
























































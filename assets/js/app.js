
const cl = console.log;

const spinner = document.getElementById('spinner');
const postform = document.getElementById('postform');
const titlecontrol = document.getElementById('title');
const bodycontrol = document.getElementById('body');
const useridcontrol = document.getElementById('userId');
const subitbtnpost = document.getElementById('subitbtnpost');
const postcontainer = document.getElementById('postcontainer');
const updatebtnpost = document.getElementById('updatebtnpost');

let postsArr = [];

const BASE_URL = `https://jsonplaceholder.typicode.com`;
const POST_URL = `${BASE_URL}/posts`;


// SWEETALERT FUNCTION
function snackBar(msg, icon) {
    Swal.fire({
        title: msg,
        icon: icon,
        timer: 2000,
        showConfirmButton: false
    });
}


// SPINNER FUNCTION
function spinnerhandle(flag) {
    if (flag) {
        spinner.classList.remove('d-none');
    } else {
        spinner.classList.add('d-none');
    }
}


// EDIT POST
function onEdit(ele) {

    let EDIT_ID = +ele.closest('.card').id;

    localStorage.setItem('EDIT_ID', EDIT_ID);

    let EDIT_URL = `${POST_URL}/${EDIT_ID}`;

    spinnerhandle(true);

    let xhr = new XMLHttpRequest();

    xhr.open("GET", EDIT_URL, true);

    xhr.onload = function () {

        spinnerhandle(false);

        if (xhr.status >= 200 && xhr.status <= 299) {

            let data = JSON.parse(xhr.response);

            titlecontrol.value = data.title;
            bodycontrol.value = data.body;
            useridcontrol.value = data.userId;

            subitbtnpost.classList.add('d-none');
            updatebtnpost.classList.remove('d-none');

            snackBar("Ready to Edit!", "info");

        } else {

            snackBar("Unable to edit post!", "error");

        }
    };

    xhr.onerror = function () {
        spinnerhandle(false);
        snackBar("Something went wrong!", "error");
    };

    xhr.send(null);
}


// CREATE POST CARD
function createpostcard(arr) {

    let result = "";

    arr.forEach(post => {

        result += `
            <div class="col-md-4 mb-3">
                <div class="card h-100" id="${post.id}">

                    <div class="card-header">
                        <h3 class="m-0">${post.id} ${post.title}</h3>
                    </div>

                    <div class="card-body">
                        <p class="m-0">${post.body}</p>
                    </div>

                    <div class="card-footer d-flex justify-content-between">

                        <button class="btn btn-sm btn-warning"
                            onclick="onEdit(this)">
                            Edit
                        </button>

                        <button class="btn btn-sm btn-danger"
                            onclick="onRemove(this)">
                            Remove
                        </button>

                    </div>

                </div>
            </div>
        `;
    });

    postcontainer.innerHTML = result;
}


// FETCH POSTS
function fetchposts() {

    spinnerhandle(true);

    let xhr = new XMLHttpRequest();

    xhr.open("GET", POST_URL, true);

    xhr.onload = function () {


        if (xhr.status >= 200 && xhr.status <= 299) {

            let data = JSON.parse(xhr.response);

            postsArr = data;

            createpostcard(data.reverse());

        } else {

            snackBar("Unable to fetch posts!", "error");

        }
    };
    spinnerhandle()
    
    xhr.onerror = function () {
        spinnerhandle(false);
        snackBar("Something went wrong!", "error");
    };

    xhr.send(null);
}

fetchposts();


// ADD POST
function onpostsubmit(eve) {

    eve.preventDefault();

    let postobj = {

        title: titlecontrol.value,
        body: bodycontrol.value.trim(),
        userId: useridcontrol.value

    };

    spinnerhandle(true);

    let xhr = new XMLHttpRequest();

    xhr.open("POST", POST_URL, true);

    

    xhr.send(JSON.stringify(postobj));

    xhr.onload = function () {

        spinnerhandle(false);

        if (xhr.status >= 200 && xhr.status <= 299) {

            let res = JSON.parse(xhr.response);

            postobj.id = res.id;

            postsArr.unshift(postobj);

            let col = document.createElement('div');

            col.className = `col-md-4 mb-3`;

            col.innerHTML = `
                <div class="card h-100" id="${postobj.id}">

                    <div class="card-header">
                        <h3 class="m-0"> ${postobj.title}</h3>
                    </div>

                    <div class="card-body">
                        <p class="m-0">${postobj.body}</p>
                    </div>

                    <div class="card-footer d-flex justify-content-between">

                        <button class="btn btn-sm btn-warning"
                            onclick="onEdit(this)">
                            Edit
                        </button>

                        <button class="btn btn-sm btn-danger"
                            onclick="onRemove(this)">
                            Remove
                        </button>

                    </div>

                </div>
            `;

            postcontainer.prepend(col);

            postform.reset();

            snackBar("Post Added Successfully!", "success");

        } else {

            snackBar("Post Not Added!", "error");

        }
    };

    xhr.onerror = function () {
        spinnerhandle(false);
        snackBar("Something went wrong!", "error");
    };
}


// UPDATE POST
function onupdatepost() {

    let UPDATE_ID = +localStorage.getItem('EDIT_ID');

    let UPDATE_OBJ = {

        title: titlecontrol.value,
        body: bodycontrol.value.trim(),
        userId: useridcontrol.value,
        id: UPDATE_ID

    };

    let UPDATE_URL = `${POST_URL}/${UPDATE_ID}`;

    spinnerhandle(true);

    let xhr = new XMLHttpRequest();

    xhr.open("PATCH", UPDATE_URL, true);


    xhr.send(JSON.stringify(UPDATE_OBJ));

    xhr.onload = function () {


        if (xhr.status >= 200 && xhr.status <= 299) {

            let res = JSON.parse(xhr.response);

            let getindex = postsArr.findIndex(p => {
                return p.id === UPDATE_ID;
            });

            
                postsArr[getindex] = UPDATE_OBJ;

            let card = document.getElementById(UPDATE_ID);

            if (card) {

                card.querySelector('.card-header h3').innerHTML =
                    `${UPDATE_OBJ.id} ${UPDATE_OBJ.title}`;

                card.querySelector('.card-body p').innerHTML =
                    UPDATE_OBJ.body;

            }

            postform.reset();

            subitbtnpost.classList.remove('d-none');

            updatebtnpost.classList.add('d-none');

            snackBar("Post Updated Successfully!", "success");

        } else {

            snackBar("Post Not Updated!", "error");

        }

        spinnerhandle()
    };

    xhr.onerror = function () {
        spinnerhandle(false);
        snackBar("Something went wrong!", "error");
        spinnerhandle()
    };
}


// DELETE POST
function onRemove(ele) {

    let REMOVE_ID = +ele.closest('.card').id;

    let REMOVE_URL = `${POST_URL}/${REMOVE_ID}`;

    Swal.fire({

        title: "Are you sure?",
        text: "You want to delete this post!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#3085d6",
        confirmButtonText: "Yes, Delete it!",
        cancelButtonText: "Cancel"

    }).then((result) => {

        if (result.isConfirmed) {

            spinnerhandle(true);

            let xhr = new XMLHttpRequest();

            xhr.open("DELETE", REMOVE_URL, true);

            xhr.send(null);

            xhr.onload = function () {


                if (xhr.status >= 200 && xhr.status <= 299) {

                    let getindex = postsArr.findIndex(p => {
                        return p.id === REMOVE_ID;
                    });

                    if (getindex !== -1) {
                        postsArr.splice(getindex, 1);
                    }

                    ele.closest('.col-md-4').remove();

                    snackBar("Post Deleted Successfully!", "success");

                } else {

                    snackBar("Post Not Deleted!", "error");

                }

                spinnerhandle()
            };

            xhr.onerror = function () {
                spinnerhandle(false);
                snackBar("Something went wrong!", "error");
                spinnerhandle();
            };
        }
    });
}


// EVENT LISTENERS
updatebtnpost.addEventListener('click', onupdatepost);

postform.addEventListener('submit', onpostsubmit);


const https = require('https');

const BASE = 'https://jsonplaceholder.typicode.com';

function eventLoopDemo() {
  console.log('1 - sync');
  setTimeout(() => console.log('4 - setTimeout (макротаска)'), 0);
  Promise.resolve().then(() => console.log('3 - promise (микротаска)'));
  console.log('2 - sync');
}

function getJsonCb(path, callback) {
  https
    .get(BASE + path, (res) => {
      let raw = '';
      res.on('data', (chunk) => (raw += chunk));
      res.on('end', () => {
        try {
          callback(null, JSON.parse(raw));
        } catch (e) {
          callback(e);
        }
      });
    })
    .on('error', (err) => callback(err));
}

function sortPostsByTitleLength(posts) {
  return [...posts].sort((a, b) => b.title.length - a.title.length);
}

function sortCommentsByName(comments) {
  return [...comments].sort((a, b) => a.name.localeCompare(b.name));
}

function postsCb(callback) {
  getJsonCb('/posts', (err, posts) => {
    if (err) return callback(err);
    callback(null, sortPostsByTitleLength(posts));
  });
}

function commentsCb(callback) {
  getJsonCb('/comments', (err, comments) => {
    if (err) return callback(err);
    callback(null, sortCommentsByName(comments));
  });
}

function getJsonPromise(path) {
  return fetch(BASE + path).then((res) => {
    if (!res.ok) throw new Error('Ошибка запроса: ' + res.status);
    return res.json();
  });
}

function pickUserFields(users) {
  return users.map(({ id, name, username, email, phone }) => ({
    id,
    name,
    username,
    email,
    phone,
  }));
}

function filterNotCompleted(todos) {
  return todos.filter((todo) => !todo.completed);
}

function usersPromise() {
  return getJsonPromise('/users').then(pickUserFields);
}

function todosPromise() {
  return getJsonPromise('/todos').then(filterNotCompleted);
}

async function getJsonAsync(path) {
  const res = await fetch(BASE + path);
  if (!res.ok) throw new Error('Ошибка запроса: ' + res.status);
  return await res.json();
}

async function postsAsync() {
  const posts = await getJsonAsync('/posts');
  return sortPostsByTitleLength(posts);
}

async function commentsAsync() {
  const comments = await getJsonAsync('/comments');
  return sortCommentsByName(comments);
}

async function usersAsync() {
  const users = await getJsonAsync('/users');
  return pickUserFields(users);
}

async function todosAsync() {
  const todos = await getJsonAsync('/todos');
  return filterNotCompleted(todos);
}

const show = (title, data) => {
  console.log(`\n=== ${title} (всего ${data.length}) ===`);
  console.log(data.slice(0, 3));
};

async function main() {
  eventLoopDemo();

  postsCb((err, posts) => {
    if (err) return console.error('posts cb:', err.message);
    show('POSTS (callback)', posts);
  });

  commentsCb((err, comments) => {
    if (err) return console.error('comments cb:', err.message);
    show('COMMENTS (callback)', comments);
  });

  usersPromise()
    .then((users) => show('USERS (promise)', users))
    .catch((err) => console.error('users promise:', err.message));

  todosPromise()
    .then((todos) => show('TODOS (promise)', todos))
    .catch((err) => console.error('todos promise:', err.message));

  try {
    show('POSTS (async)', await postsAsync());
    show('COMMENTS (async)', await commentsAsync());
    show('USERS (async)', await usersAsync());
    show('TODOS (async)', await todosAsync());
  } catch (err) {
    console.error('async:', err.message);
  }
}

main();

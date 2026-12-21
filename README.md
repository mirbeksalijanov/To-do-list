# To-Do List App

A to-do list website with API integration. The design follows the Figma mockup
**"Simple to-do list (Community)"**: light and dark cards, Rubik font, blue checkboxes
and a diagonal two-tone background.

- **Live demo:** https://github.com/mirbeksalijanov/To-do-list
- **Figma design:** https://www.figma.com/design/8olDHUsjr2UritRbywxNPE/Simple-to-do-list--Community-
- **Presentation:** https://docs.google.com/presentation/d/1lzyu9N0sZsFKHKYhPTXs5a0gB5JFU6E0WdlPQK3fFRU/edit?usp=sharing

## Features

- Load tasks from a REST API (JSONPlaceholder) when the app is opened for the first time
- Add a new task with a **deadline** and a **priority** (low, medium, high)
- Mark tasks as done (strike-through text, blue checkbox as in the mockup)
- Delete a task or indent it (nested task, as in the mockup)
- **Priority system:** colored label on every task, click it to change the priority
- **Deadline tracker:** due date under the task, overdue tasks are highlighted in red
- **Progress dashboard:** "X of Y completed" with a progress bar
- Filters: All / Active / Done
- "Clear completed" button
- The list is saved in the browser (localStorage), so it stays after a page refresh
- Loading and error messages (no internet, server error)
- Responsive layout for desktop, tablet and phone

## Technologies

HTML, CSS, JavaScript (no frameworks), Fetch API, localStorage, Google Fonts (Rubik)

## Installation

No installation or API key is required.

1. Clone the repository:
   ```
   git clone [your repository link]
   cd todo-app
   ```
   (or download the ZIP from GitHub and unpack it)

## Launch

Open `index.html` in a browser (double click), or in VS Code right click `index.html`
and choose **Open with Live Server**. An internet connection is needed for the API and the font.

## How the API is used

The app uses the free test API [JSONPlaceholder](https://jsonplaceholder.typicode.com/todos)
(no key needed). All requests are in `script.js` and go through one helper function `api()`.

| Action | Request |
| --- | --- |
| Load tasks on the first visit | `GET /todos?_limit=4` |
| Add a task | `POST /todos` |
| Mark a task as done / not done | `PATCH /todos/:id` |
| Delete a task | `DELETE /todos/:id` |

JSONPlaceholder answers to every request but does not really store the data.
That is why the list is also saved in `localStorage`. Priority, deadline and indent
are visual settings of this app: the test API does not have such fields, so they are
stored only in the browser. If the server is not available, the change is still applied
on the page and a message tells that it is saved on this device only.

## Project structure

```
todo-app/
├── index.html    page structure (two cards from the mockup)
├── style.css     design tokens and styles from Figma
├── script.js     API requests, state, drawing the cards
└── README.md
```

## Design tokens (from Figma)

| Token | Value |
| --- | --- |
| Text (light card) | `#161717` |
| Dark card / dark half of the page | `#333333` |
| Checkbox border | `#B4B4B4` |
| Accent (checked checkbox) | `#29ABE2` |
| Card | width 548 px, padding 48 px, radius 16 px |
| Title | Rubik Medium, 36 px |
| Task text | Rubik Regular, 32 px |
| Checkbox | 48 × 48 px, gap 24 px, indent 64 px |

## Deploy to GitHub Pages

1. Push the project to a GitHub repository.
2. Open **Settings → Pages**, choose branch `main` and folder `/ (root)`, press Save.
3. After a minute the site is available at `https://<your-username>.github.io/<repository>/`.

## Author

Salijanov Mirbek, group SCA 25A

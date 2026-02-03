# Grocery CRUD App

A full-stack CRUD (Create, Read, Update, Delete) application for managing multiple grocery shopping lists.

## Features

- ✅ **Multiple Lists**: Create and manage multiple grocery lists (e.g., Weekly Shopping, Party Supplies)
- ✅ Add new grocery items with name, quantity, and category
- ✅ View all grocery items in a beautiful interface
- ✅ Edit existing items
- ✅ Delete items
- ✅ Mark items as purchased
- ✅ Filter items (All, To Buy, Purchased)
- ✅ Rename and delete lists
- ✅ Responsive design for mobile and desktop

## Tech Stack

- **Backend**: Node.js + Express
- **Frontend**: HTML, CSS, JavaScript (Vanilla)
- **Storage**: In-memory (resets on server restart)

## Installation

1. Open the project folder in VS Code

2. Open the integrated terminal (Terminal → New Terminal)

3. Install dependencies:
```bash
npm install
```

## Running the App

1. Start the server:
```bash
npm start
```

Or for development with auto-restart:
```bash
npm run dev
```

2. Open your browser and go to:
```
http://localhost:3000
```

## Usage

### Managing Lists

#### Creating a New List
1. Click the "+ New List" button
2. Enter a name for your list (e.g., "Weekly Shopping", "Party Supplies")
3. Click "Create List"

#### Switching Between Lists
- Use the dropdown menu to select which list you want to view

#### Renaming a List
1. Select the list you want to rename
2. Click the "Rename" button
3. Enter the new name
4. Click "Save Changes"

#### Deleting a List
1. Select the list you want to delete
2. Click the "Delete List" button
3. Confirm the deletion (this will delete all items in the list)

### Managing Items

#### Adding Items
1. Select a list from the dropdown
2. Fill in the item name, quantity, and select a category
3. Click "Add Item"

#### Marking as Purchased
- Click the checkbox next to any item to mark it as purchased/unpurchased

#### Editing Items
1. Click the "Edit" button on any item
2. Update the fields in the modal
3. Click "Save Changes"

#### Deleting Items
- Click the "Delete" button on any item
- Confirm the deletion

#### Filtering
- Click "All Items" to see everything
- Click "To Buy" to see only unpurchased items
- Click "Purchased" to see only purchased items

## API Endpoints

### Lists
- `GET /api/lists` - Get all lists
- `GET /api/lists/:listId` - Get a specific list with items
- `POST /api/lists` - Create a new list
- `PUT /api/lists/:listId` - Update list name
- `DELETE /api/lists/:listId` - Delete a list

### Grocery Items
- `GET /api/lists/:listId/groceries` - Get all groceries in a list
- `GET /api/lists/:listId/groceries/:id` - Get a single grocery
- `POST /api/lists/:listId/groceries` - Create a new grocery
- `PUT /api/lists/:listId/groceries/:id` - Update a grocery
- `DELETE /api/lists/:listId/groceries/:id` - Delete a grocery

## Project Structure

```
grocery-app/
├── server.js           # Express server with API routes
├── package.json        # Project dependencies
├── public/
│   ├── index.html     # Main HTML file
│   ├── styles.css     # Styling
│   └── app.js         # Frontend JavaScript
└── README.md          # This file
```

## Notes

- Data is stored in memory and will be lost when the server restarts
- To persist data, consider adding a database (SQLite, MongoDB, etc.)
- The app runs on port 3000 by default (configurable via PORT environment variable)
- Each list is independent with its own set of items

## Use Cases

- **Weekly Shopping**: Create a list for your regular grocery shopping
- **Party Planning**: Separate list for party supplies and special items
- **Recipe Shopping**: Lists for specific recipes or meal prep
- **Household Items**: Keep track of household supplies separately
- **Bulk Shopping**: Dedicated list for warehouse store trips

## Future Enhancements

- Database integration for persistent storage
- User authentication
- List sharing between users
- List templates
- Price tracking
- Recipe integration
- Shopping history

## License

MIT

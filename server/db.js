const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPathConfig = process.env.DB_PATH || '../database/database.sqlite';
const dbPath = path.isAbsolute(dbPathConfig) ? dbPathConfig : path.resolve(__dirname, dbPathConfig);
const dbDir = path.dirname(dbPath);

if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database', err.message);
  } else {
    console.log('Connected to the SQLite database.');
    
    
    db.serialize(() => {
      
      db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        email TEXT UNIQUE,
        password TEXT
      )`);

      
      db.run(`CREATE TABLE IF NOT EXISTS menu_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        category TEXT,
        isVeg INTEGER,
        description TEXT,
        fullDescription TEXT,
        image TEXT,
        servings TEXT,
        price REAL
      )`);


      db.run(`CREATE TABLE IF NOT EXISTS ingredients (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        menu_item_id INTEGER,
        name TEXT,
        quantity TEXT,
        cost REAL,
        FOREIGN KEY (menu_item_id) REFERENCES menu_items (id)
      )`);

      
      db.run(`CREATE TABLE IF NOT EXISTS saved_recipes (
        user_id INTEGER,
        menu_item_id INTEGER,
        PRIMARY KEY (user_id, menu_item_id),
        FOREIGN KEY (user_id) REFERENCES users (id),
        FOREIGN KEY (menu_item_id) REFERENCES menu_items (id)
      )`);

      db.run(`CREATE TABLE IF NOT EXISTS events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        name TEXT,
        date TEXT,
        guest_count INTEGER,
        budget REAL,
        FOREIGN KEY (user_id) REFERENCES users (id)
      )`);

      db.run(`CREATE TABLE IF NOT EXISTS event_menus (
        event_id INTEGER,
        menu_item_id INTEGER,
        PRIMARY KEY (event_id, menu_item_id),
        FOREIGN KEY (event_id) REFERENCES events (id),
        FOREIGN KEY (menu_item_id) REFERENCES menu_items (id)
      )`);
      
      
      db.run(`CREATE TABLE IF NOT EXISTS vendors (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        name TEXT,
        service TEXT,
        contact TEXT,
        FOREIGN KEY (user_id) REFERENCES users (id)
      )`);

      
      db.get("SELECT COUNT(*) as count FROM menu_items", (err, row) => {
        if (!err && row.count === 0) {
          const insertMenu = db.prepare(`INSERT INTO menu_items 
            (name, category, isVeg, description, fullDescription, image, servings, price) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
          
          const insertIngredient = db.prepare(`INSERT INTO ingredients 
            (menu_item_id, name, quantity, cost) 
            VALUES (?, ?, ?, ?)`);

          const defaultItems = [
            {
              name: "Classic Bruschetta", category: "starter", isVeg: 1, 
              description: "Toasted bread with garlic, tomatoes and basil.", 
              fullDescription: "A classic Italian antipasto featuring freshly toasted artisanal bread, rubbed with garlic and topped with locally sourced tomatoes, basil, and extra virgin olive oil.",
              image: "/assets/bruschetta.jpg",
              servings: "For 2 people", price: 12.50,
              ingredients: [
                { name: "Artisanal Bread", quantity: "4 slices", cost: 2.0 },
                { name: "Tomatoes", quantity: "200g", cost: 1.5 },
                { name: "Garlic", quantity: "2 cloves", cost: 0.5 },
                { name: "Olive Oil", quantity: "2 tbsp", cost: 1.0 }
              ]
            },
            {
              name: "Grilled Lemon Salmon", category: "main", isVeg: 0, 
              description: "Fresh salmon fillet grilled with herbs.", 
              fullDescription: "A premium main course featuring a perfectly grilled wild-caught salmon fillet, seasoned with a blend of Mediterranean herbs and fresh lemon juice.",
              image: "/assets/salmon.jpg",
              servings: "For 1 person", price: 28.00,
              ingredients: [
                { name: "Salmon Fillet", quantity: "1 piece", cost: 12.0 },
                { name: "Lemon", quantity: "1/2", cost: 0.5 },
                { name: "Herbs", quantity: "To taste", cost: 1.0 }
              ]
            },
            {
              name: "Truffle Mashed Potatoes", category: "sides", isVeg: 1, 
              description: "Creamy potatoes with a hint of truffle oil.", 
              fullDescription: "Velvety smooth mashed potatoes enriched with butter, heavy cream, and infused with aromatic white truffle oil.",
              image: "/assets/potatoes.jpg",
              servings: "For 3 people", price: 15.00,
              ingredients: [
                { name: "Potatoes", quantity: "500g", cost: 2.0 },
                { name: "Butter", quantity: "100g", cost: 1.5 },
                { name: "Truffle Oil", quantity: "1 tbsp", cost: 4.0 }
              ]
            },
            {
              name: "Authentic Tiramisu", category: "desert", isVeg: 1, 
              description: "Italian coffee-flavored dessert.", 
              fullDescription: "Layers of espresso-soaked ladyfingers and a light, sweet mascarpone cream, dusted heavily with rich cocoa powder.",
              image: "/assets/tiramisu.jpg",
              servings: "For 4 people", price: 18.00,
              ingredients: [
                { name: "Ladyfingers", quantity: "1 pack", cost: 3.0 },
                { name: "Mascarpone", quantity: "250g", cost: 4.5 },
                { name: "Espresso", quantity: "1 cup", cost: 1.0 }
              ]
            },
            {
              name: "Chicken Tikka Masala", category: "main", isVeg: 0, 
              description: "Marinated chicken in a creamy spiced sauce.", 
              fullDescription: "Tender chunks of chicken marinated in yogurt and spices, roasted in an oven, and served in a rich, creamy tomato-based curry sauce.",
              image: "/assets/tikka.jpg",
              servings: "For 4 people", price: 32.00,
              ingredients: [
                { name: "Chicken Breast", quantity: "500g", cost: 8.0 },
                { name: "Yogurt", quantity: "1 cup", cost: 1.5 },
                { name: "Tomato Puree", quantity: "1 cup", cost: 2.0 },
                { name: "Spices", quantity: "To taste", cost: 2.5 }
              ]
            },
            {
              name: "Roasted Asparagus", category: "sides", isVeg: 1, 
              description: "Oven-roasted asparagus with parmesan.", 
              fullDescription: "Fresh asparagus spears lightly coated in olive oil, sprinkled with sea salt and black pepper, then roasted until tender and topped with parmesan cheese.",
              image: "/assets/asparagus.jpg",
              servings: "For 2 people", price: 11.00,
              ingredients: [
                { name: "Asparagus", quantity: "1 bunch", cost: 4.0 },
                { name: "Parmesan", quantity: "2 tbsp", cost: 1.5 },
                { name: "Olive Oil", quantity: "1 tbsp", cost: 0.5 }
              ]
            }
          ];

          db.serialize(() => {
            defaultItems.forEach((item, index) => {
              const itemId = index + 1;
              insertMenu.run([item.name, item.category, item.isVeg, item.description, item.fullDescription, item.image, item.servings, item.price]);
              item.ingredients.forEach(ing => {
                insertIngredient.run([itemId, ing.name, ing.quantity, ing.cost]);
              });
            });
            insertMenu.finalize();
            insertIngredient.finalize();
            console.log('Seeded initial menu data.');
          });
        }
      });
    });
  }
});

module.exports = db;

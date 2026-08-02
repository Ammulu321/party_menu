export const initialData = [
  {
    id: "1",
    name: "Bruschetta",
    category: "starter",
    isVeg: true,
    description: "Grilled bread rubbed with garlic and topped with olive oil and salt.",
    fullDescription: "A classic Italian antipasto. Grilled bread rubbed with garlic and topped with tomatoes, olive oil, basil, and salt.",
    image: "https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    ingredients: [
      { name: "Bread", quantity: "4 slices" },
      { name: "Tomatoes", quantity: "200g" },
      { name: "Garlic", quantity: "2 cloves" },
      { name: "Olive Oil", quantity: "2 tbsp" }
    ],
    servings: "For 2 people"
  },
  {
    id: "2",
    name: "Chicken Tikka Masala",
    category: "main",
    isVeg: false,
    description: "Roasted marinated chicken chunks in a spiced sauce.",
    fullDescription: "A popular dish consisting of roasted marinated chicken chunks (chicken tikka) in a creamy, spiced tomato sauce.",
    image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    ingredients: [
      { name: "Chicken", quantity: "500g" },
      { name: "Yogurt", quantity: "1 cup" },
      { name: "Tomato Puree", quantity: "1 cup" },
      { name: "Spices", quantity: "To taste" }
    ],
    servings: "For 4 people"
  },
  {
    id: "3",
    name: "Garlic Bread",
    category: "sides",
    isVeg: true,
    description: "Bread topped with garlic and olive oil or butter.",
    fullDescription: "Delicious, buttery, and garlic-infused bread, often served as an accompaniment to pasta dishes.",
    image: "https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    ingredients: [
      { name: "Baguette", quantity: "1 loaf" },
      { name: "Butter", quantity: "100g" },
      { name: "Garlic", quantity: "4 cloves" }
    ],
    servings: "For 4 people"
  },
  {
    id: "4",
    name: "Tiramisu",
    category: "desert",
    isVeg: true,
    description: "Coffee-flavored Italian dessert.",
    fullDescription: "A classic Italian dessert made of ladyfingers dipped in coffee, layered with a whipped mixture of eggs, sugar, and mascarpone cheese, flavored with cocoa.",
    image: "https://images.unsplash.com/photo-1571115177098-24ec42ed204d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    ingredients: [
      { name: "Ladyfingers", quantity: "1 pack" },
      { name: "Mascarpone", quantity: "250g" },
      { name: "Espresso", quantity: "1 cup" },
      { name: "Cocoa Powder", quantity: "2 tbsp" }
    ],
    servings: "For 6 people"
  },
  {
    id: "5",
    name: "Grilled Salmon",
    category: "main",
    isVeg: false,
    description: "Fresh salmon fillet grilled to perfection.",
    fullDescription: "A healthy and delicious main course featuring a perfectly grilled salmon fillet, seasoned with herbs and lemon.",
    image: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    ingredients: [
      { name: "Salmon Fillet", quantity: "2 pieces" },
      { name: "Lemon", quantity: "1" },
      { name: "Olive Oil", quantity: "1 tbsp" },
      { name: "Herbs", quantity: "To taste" }
    ],
    servings: "For 2 people"
  }
];

export const filterMenuItems = (params) => {
  let filtered = [...initialData];

  const category = params.get('category');
  if (category && category !== 'all') {
    filtered = filtered.filter(item => item.category === category);
  }

  const diet = params.get('diet');
  if (diet && diet !== 'all') {
    const isVegParam = diet === 'veg';
    filtered = filtered.filter(item => item.isVeg === isVegParam);
  }

  const name = params.get('name');
  if (name) {
    filtered = filtered.filter(item => item.name.toLowerCase().includes(name.toLowerCase()));
  }

  return filtered;
};

export const getMenuItemById = (id) => {
  return initialData.find(item => item.id === id);
};

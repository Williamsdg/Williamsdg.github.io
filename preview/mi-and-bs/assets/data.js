/* Mi & B's Deli & Bistro concept — seed content.
   Every name, description and price below was read from miandbs.com on 2026-12-22 (see FACTS.md for the source of each menu).
   Dietary labels are only the ones the restaurant itself publishes. Nothing here is invented; open questions are in OWNER-CONFIRM.md.
   Shape: one "content" document (published by the dashboard) + demo orders and inquiries (ops). */
(function (root) {
  'use strict';
  /* item: I(id, name, price, description, extras) — extras: v variants [[name, price]], m modifier group ids, diet labels, heart (marked as a favourite on their printed menu), photo slug */
  function I(id, n, p, d, x) { var o = { id: id, n: n, p: p, d: d || '' }; if (x) for (var k in x) o[k] = x[k]; return o; }
  function S(id, name, note, items) { return { id: id, name: name, note: note || '', items: items }; }

  var MODS = {
    'avo-add': { name: 'Add on', min: 0, max: 2, opts: [['Eggs your way', 4], ['Smoked salmon', 14]] },
    'quiche': { name: 'Quiche', min: 1, max: 1, opts: [['Vegetable', 0], ['Caramelized onion, bacon & cheddar', 0]] },
    'salad-add': { name: 'Add on', min: 0, max: 3, opts: [['Chicken', 8], ['Shrimp', 10], ['Salmon', 17], ['Honey soy salmon', 18], ['Barbacoa beef', 9], ['Mojo pork', 8], ['Smoked salmon', 14], ['Tuna salad', 6], ['Basil chicken salad', 7]] },
    'dinner-salad-add': { name: 'Add on', min: 0, max: 2, opts: [['Chicken', 8], ['Shrimp', 10], ['Salmon', 17], ['Honey soy salmon', 18]] },
    'bowl-base': { name: 'Base', min: 1, max: 1, opts: [['Cilantro rice', 0], ['Quinoa', 0]] },
    'dressing': { name: 'Dressing', min: 1, max: 1, opts: [['Creamy balsamic', 0], ['Red wine vinaigrette', 0]] },
    'bread': { name: 'Bread', min: 1, max: 1, opts: [['Bahamian white', 0], ['Bahamian wheat', 0], ['Spinach wrap', 0], ['English muffin', 0], ['Ciabatta', 1], ['Focaccia', 1], ['Marbled rye', 1], ['Gluten free wrap', 1]] },
    'side': { name: 'Side', min: 1, max: 1, opts: [['Chips', 0], ['Pasta salad', 0], ['Carrot sticks', 0], ['Side green salad', 5]] },
    'byo-meat': { name: 'Meat', min: 1, max: 1, opts: [['Ham', 0], ['Turkey', 0], ['Salami', 0], ['Roast beef', 0], ['Pepperoni', 0], ['No meat', 0]] },
    'byo-cheese': { name: 'Cheese', min: 1, max: 1, opts: [['Cheddar', 0], ['Swiss', 0], ['Smoked gouda', 0], ['No cheese', 0]] },
    'eggwich-bread': { name: 'Bread', min: 1, max: 1, opts: [['White', 0], ['Wheat', 0], ['Spinach wrap', 0], ['English muffin', 0], ['Everything bagel', 1], ['Ciabatta', 1], ['Gluten free wrap', 1]] },
    'eggwich-add': { name: 'Add on', min: 0, max: 4, opts: [['Ham', 4], ['Turkey', 4], ['Avocado', 2], ['Bacon', 2]] },
    'egg-style': { name: 'Eggs', min: 1, max: 1, opts: [['Fried', 0], ['Over easy', 0], ['Over hard', 0], ['Scrambled', 0], ['Poached', 0]] },
    'bk-carb': { name: 'Potatoes or grits', min: 1, max: 1, opts: [['Breakfast potatoes', 0], ['Grits', 0]] },
    'bk-protein': { name: 'Sausage or bacon', min: 1, max: 1, opts: [['Maple sausage', 0], ['Kielbasa sausage', 0], ['Applewood bacon', 0]] },
    'toast': { name: 'Toast', min: 1, max: 1, opts: [['White', 0], ['Wheat', 0]] },
    'om-veg': { name: 'Veggies', min: 0, max: 5, opts: [['Greens', 1.5], ['Mushrooms', 1.5], ['Peppers', 1.5], ['Caramelized onions', 1.5], ['Tomatoes', 1.5]] },
    'om-meat': { name: 'Meats', min: 0, max: 5, opts: [['Maple ham', 2], ['Turkey', 2], ['Applewood bacon', 2], ['Maple sausage', 2], ['Kielbasa', 2]] },
    'om-cheese': { name: 'Cheeses', min: 0, max: 4, opts: [['Parmesan', 1], ['Goat cheese', 1], ['Blue cheese', 1], ['Mozzarella', 1]] },
    'flat-add': { name: 'Add ons', min: 0, max: 5, opts: [['Mushrooms', 2], ['Jalapeños', 2], ['Red onions', 2], ['Bacon', 2], ['Pepperoni', 2]] },
    'wedge-add': { name: 'Finish', min: 0, max: 1, opts: [['Truffle & parmesan', 2]] },
    'bk-bacon-sausage': { name: 'Choose one', min: 1, max: 1, opts: [['Applewood bacon', 0], ['Maple sausage', 0]] },
    'bk-avo-add': { name: 'Add', min: 0, max: 1, opts: [['Smoked salmon', 7]] },
    'bk-om-add': { name: 'Add', min: 0, max: 3, opts: [['Premium meat', 4], ['Avocado', 5], ['Smoked salmon', 8]] },
    'bk-pancake-add': { name: 'Add', min: 0, max: 1, opts: [['Fresh berries or banana', 3]] },
    'lemonade-flavor': { name: 'Flavor', min: 0, max: 1, opts: [['Ginger', 1], ['Lavender', 1], ['Strawberry', 1]] },
    'tea-sweet': { name: 'How', min: 1, max: 1, opts: [['Sweetened', 0], ['Unsweetened', 0]] },
    'mojito': { name: 'Style', min: 1, max: 1, opts: [['Classic', 0], ['Passionfruit', 1], ['Strawberry', 1]] },
    'margarita': { name: 'Style', min: 1, max: 1, opts: [['Classic', 0], ['Spicy', 1], ['Strawberry', 1]] },
    'bellini': { name: 'Flavor', min: 1, max: 1, opts: [['Peach', 0], ['Strawberry', 0], ['Passionfruit', 0]] }
  };

  var MENUS = [
    {
      id: 'breakfast', name: 'Breakfast', when: 'Monday to Friday, 8:30 to 11am', order: true,
      blurb: 'Weekday mornings on the canal: eggs, guava French toast and the deli counter.',
      sections: [
        S('bk-signatures', 'House signatures', '', [
          I('bk-shrimp-grits', 'Signature Island Shrimp & Grits', 26, 'Jumbo shrimp in a creamy Cajun sauce, served over rich, cheesy yellow grits.'),
          I('bk-salmon-benedict', 'Smoked Salmon Benedict', 25, 'Poached eggs, premium smoked salmon, toasted English muffin and silky hollandaise, with fresh dill.', { photo: 'eggs-royale' }),
          I('bk-signature-breakfast', 'Mi & B’s Signature Breakfast', 22, 'Two eggs any style, applewood bacon or maple sausage, charred tomatoes, breakfast potatoes or grits and artisan toast.', { m: ['egg-style', 'bk-bacon-sausage', 'bk-carb'], photo: 'breakfast-plate' }),
          I('bk-guava-french-toast', 'Signature Bahamian Guava French Toast', 18, 'Golden brioche, guava compote, vanilla cream and toasted coconut.')
        ]),
        S('bk-favourites', 'Bistro breakfast favourites', '', [
          I('bk-eggs-benedict', 'Classic Eggs Benedict', 19, 'Poached eggs, maple ham, toasted English muffin and hollandaise.'),
          I('bk-avocado-toast', 'Smashed Avocado Toast', 18, 'Artisan sourdough, smashed avocado, two poached eggs, feta and chilli flakes.', { m: ['bk-avo-add'] }),
          I('bk-omelet', 'Build Your Own Omelet', 14, 'Three eggs with your choice of two vegetables and one cheese, served with artisan toast.', { m: ['bk-om-add'], photo: 'omelette' }),
          I('bk-pancakes', 'Buttermilk Pancake Stack', 15, 'Fluffy pancakes, whipped butter and pure maple syrup.', { m: ['bk-pancake-add'] }),
          I('bk-superfood-bowl', 'Signature Superfood Bowl', 16, 'Greek yogurt, granola, seasonal fruit, chia seeds, coconut and honey.')
        ]),
        S('bk-deli', 'From the deli', '', [
          I('bk-salmon-bagel', 'Smoked Salmon Bagel', 22, 'Premium smoked salmon, whipped cream cheese, red onions, capers and fresh dill.', { photo: 'smoked-salmon-bagel' }),
          I('bk-croissant', 'Breakfast Croissant', 15, 'Butter croissant, soft scrambled eggs, applewood bacon and cheddar.'),
          I('bk-eggwich', 'Mi & B’s Signature Egg-wich', 14, 'Eggs, applewood bacon or maple sausage, melted cheddar and house sauce on a toasted brioche.', { m: ['bk-bacon-sausage'] })
        ]),
        S('bk-enhancements', 'Breakfast enhancements', 'Available with any breakfast entrée.', [
          I('bk-add-bacon-sausage', 'Applewood Bacon or Maple Sausage', 6, '', { m: ['bk-bacon-sausage'] }),
          I('bk-add-avocado', 'Fresh Avocado', 5, ''),
          I('bk-add-salmon', 'Smoked Salmon', 8, ''),
          I('bk-add-fruit', 'Seasonal Fresh Fruit', 6, '')
        ])
      ]
    },
    {
      id: 'brunch', name: 'Brunch', when: 'Saturday and Sunday, 9:30am to 3:30pm', order: true,
      blurb: 'Pancake stacks, three kinds of benny and shrimp over yellow grits, served by the water.',
      sections: [
        S('br-stacks', 'Breakfast stacks', 'Three fluffy buttermilk pancakes.', [
          I('br-berry-bliss', 'Berry Bliss', 16, 'Berry compote, fresh berries.', { heart: 1, photo: 'berry-bliss' }),
          I('br-nutella', 'Nutella', 16, 'Nutella drizzle, toasted nuts.', { diet: ['Tree nuts'] }),
          I('br-apple-caramel', 'Apple Caramel', 16, 'Cinnamon apples, salted caramel sauce.', { photo: 'apple-caramel' })
        ]),
        S('br-benedicts', 'Benedicts', 'Served on an English muffin with poached eggs and hollandaise.', [
          I('br-classic-benny', 'Classic Benny', 16, 'Maple ham, poached eggs.'),
          I('br-eggs-royale', 'Eggs Royale', 20, 'Smoked salmon, poached eggs.', { photo: 'eggs-royale' }),
          I('br-crab-cake-benny', 'Crab Cake Benny', 23, 'Herbed crab cakes, poached eggs.', { photo: 'crab-cake-benny' })
        ]),
        S('br-handhelds', 'Handhelds', '', [
          I('br-avocado-smash', 'Avocado Smash', 14, 'Marbled rye, smashed avocado, tomato, radish, red pepper flakes, greens, parmesan.', { heart: 1, m: ['avo-add'], diet: ['Vegetarian'], photo: 'avocado-smash' }),
          I('br-eggwich', 'Eggwich', 13, 'Scrambled eggs, cheddar, greens, tomato, mayo, mustard. Served with chips, pasta salad or carrot sticks.', { m: ['eggwich-bread', 'eggwich-add', 'side'], photo: 'eggwich' }),
          I('br-salmon-bagel', 'Smoked Salmon Bagel', 25, 'Smoked salmon, cream cheese, capers, red onions, cucumber, dill, everything bagel.', { photo: 'smoked-salmon-bagel' }),
          I('br-bagel-cream-cheese', 'Bagel & Cream Cheese', 5, 'Everything bagel and cream cheese spread.')
        ]),
        S('br-mains', 'Mains', '', [
          I('br-breakfast', 'Mi & B’s Breakfast', 18, 'Two eggs any style, charred tomato, greens, breakfast potatoes or grits, maple sausage or kielbasa sausage or applewood bacon, white or wheat toast.', { heart: 1, m: ['egg-style', 'bk-carb', 'bk-protein', 'toast'], photo: 'breakfast-plate' }),
          I('br-quiche', 'Quiche & Salad', 16, 'Vegetable or caramelized onion, bacon & cheddar. Served with a side green salad.', { m: ['quiche'], photo: 'quiche-salad' }),
          I('br-shrimp-grits', 'Southern Shrimp & Grits', 24, 'Jumbo shrimp in a Cajun sauce, paired with buttered yellow grits.', { heart: 1, diet: ['Shellfish'] }),
          I('br-tuna-grits', 'Bahamian Tuna & Grits', 14, 'Tuna salad paired with buttered yellow grits.'),
          I('br-superfood-bowl', 'Superfood Bowl', 15, 'Chia pudding, berry compote, fresh fruit, granola, peanut butter toast points.', { diet: ['Vegetarian', 'Vegan', 'Dairy free', 'Peanuts'], photo: 'superfood-bowl' }),
          I('br-omelette', 'Build Your Omelette', 11, 'Three eggs and cheddar. Add veggies, meats and cheeses.', { m: ['om-veg', 'om-meat', 'om-cheese'], photo: 'omelette' })
        ]),
        S('br-sides', 'Sides', '', [
          I('br-side-bacon', 'Applewood Bacon', 5), I('br-side-bagel', 'Bagel & Cream Cheese', 5), I('br-side-eggs', 'Side 2 Eggs', 4),
          I('br-side-sausage', 'Maple Sausage', 5), I('br-side-guac', 'Guacamole', 3), I('br-side-toast', 'White or Wheat Toast', 2, '', { m: ['toast'] }),
          I('br-side-pancake', 'Side Pancake', 3), I('br-side-grits', 'Yellow Grits', 3), I('br-side-kielbasa', 'Kielbasa Sausage', 5), I('br-side-salad', 'Side Green Salad', 5)
        ])
      ]
    },
    {
      id: 'lunch', name: 'Lunch', when: 'Monday to Friday, 11am to 3:30pm', order: true,
      blurb: 'Deli sandwiches on Bahamian bread, pressed Cubanos, bowls and big salads.',
      sections: [
        S('lu-small', 'Small plates', '', [
          I('lu-avocado-smash', 'Avocado Smash', 14, 'Marbled rye, avocado, radish, tomatoes, greens, red pepper flakes, grated parmesan.', { m: ['avo-add'], diet: ['Vegetarian'], photo: 'avocado-smash' }),
          I('lu-quiche', 'Quiche & Salad', 18, 'Caramelized onion, bacon & cheddar, paired with a green side salad.', { photo: 'quiche-salad' }),
          I('lu-soup', 'Soup of the Day', null, 'Ask what’s in the pot today.', { v: [['Cup', 7], ['Bowl', 11]] }),
          I('lu-tacos', 'Tacos', null, 'Greens, pickled onions, guacamole, roasted tomato salsa, cilantro jalapeño crema.', { v: [['Barbacoa beef', 17], ['Grilled shrimp', 19]], photo: 'tacos' }),
          I('lu-hot-crab-dip', 'Hot Crab Dip', 19, 'Lump crab, artichokes, tortilla chips.', { heart: 1, diet: ['Shellfish'], photo: 'hot-crab-dip' }),
          I('lu-superfood-bowl', 'Superfood Bowl', 15, 'Chia pudding, berry compote, fresh fruit, granola, peanut butter toast points.', { diet: ['Vegetarian', 'Vegan', 'Dairy free', 'Peanuts'], photo: 'superfood-bowl' })
        ]),
        S('lu-salads', 'Salads & bowls', '', [
          I('lu-signature-salad', 'Mi & B’s Signature Salad', 19, 'Greens, roasted beets, candied walnuts, goat cheese, roasted carrots, craisins, toasted pumpkin seeds. Creamy balsamic or red wine vinaigrette.', { heart: 1, m: ['dressing', 'salad-add'], diet: ['Tree nuts'], photo: 'signature-salad' }),
          I('lu-pesto-caesar', 'Pesto Caesar Salad', 18, 'Romaine, hard boiled egg, parmesan, garlic croutons, pesto, Caesar dressing.', { m: ['salad-add'], diet: ['Eggs'], photo: 'pesto-caesar' }),
          I('lu-cobb', 'Cobb Salad', 18, 'Romaine, tomatoes, bacon, blue cheese, hard boiled egg, honey mustard vinaigrette.', { m: ['salad-add'], diet: ['Eggs'], photo: 'cobb-salad' }),
          I('lu-latin-bowl', 'Latin Bowl', 16, 'Black beans, guac, greens, plantains, roasted tomato salsa, cilantro jalapeño crema. Choice of cilantro rice or quinoa.', { m: ['bowl-base', 'salad-add'], photo: 'latin-bowl' }),
          I('lu-harvest-bowl', 'Harvest Bowl', 16, 'Roasted sweet potato & peppers, guac, greens, pickled onion, cilantro jalapeño crema. Choice of cilantro rice or quinoa.', { heart: 1, m: ['bowl-base', 'salad-add'], diet: ['Vegetarian'], photo: 'harvest-bowl' }),
          I('lu-honey-soy-salmon', 'Honey Soy Salmon Bowl', 32, 'Honey soy salmon, cucumber, pickled ginger, guac, spicy mayo, chili crisps. Choice of cilantro rice or quinoa.', { heart: 1, m: ['bowl-base'] })
        ]),
        S('lu-classic', 'Classic sandwiches', 'Served with chips, pasta salad or carrot sticks. Side green salad +$5.', [
          I('lu-tuna', 'Albacore Tuna Salad', 15, 'Tomatoes, greens, choice of bread.', { m: ['bread', 'side'] }),
          I('lu-lemon-basil-chicken', 'Lemon Basil Chicken Salad', 16, 'Tomatoes, greens, choice of bread.', { m: ['bread', 'side'], photo: 'sandwich' }),
          I('lu-reuben', 'Pastrami Reuben', 19, 'Pastrami, Swiss, sauerkraut, Russian dressing, marbled rye, pressed.', { m: ['side'] }),
          I('lu-cubano', 'Cubano', 19, 'Mojo pork, ham, Swiss, pickles, pickled onions, mojo sauce, mustard, ciabatta, pressed.', { m: ['side'] }),
          I('lu-salmon-bagel', 'Smoked Salmon Bagel', 25, 'Smoked salmon, cream cheese, capers, red onions, cucumber, dill, lemon, everything bagel.', { m: ['side'], photo: 'smoked-salmon-bagel' }),
          I('lu-club', 'Club', 18, 'Turkey, maple ham, crispy bacon, cheddar, tomatoes, greens, mayo, mustard.', { heart: 1, m: ['bread', 'side'] }),
          I('lu-blt', 'B.L.T.', 14, 'Crispy bacon, smashed avocado, basil aioli, tomatoes, greens.', { m: ['bread', 'side'] }),
          I('lu-byo', 'Build Your Own', 16, 'Mayo, mustard, tomatoes, greens, with your meat and cheese.', { m: ['bread', 'byo-meat', 'byo-cheese', 'side'] }),
          I('lu-eggwich', 'Eggwich', 13, 'Scrambled eggs, cheddar, greens, tomato, mayo, mustard.', { m: ['bread', 'eggwich-add', 'side'], photo: 'eggwich' })
        ]),
        S('lu-signature', 'Signature sandwiches', 'Served with chips, pasta salad or carrot sticks. Side green salad +$5.', [
          I('lu-smokin-turkey', 'Smokin Turkey', 21, 'Smoked gouda, smashed avocado, garlic herb spread, basil aioli, tomato, greens, focaccia.', { m: ['side'] }),
          I('lu-italiana', 'Italiana', 21, 'Pepperoni, salami, ham, Swiss, tomatoes, greens, mustard, focaccia.', { m: ['side'] }),
          I('lu-truffle-burger', 'Truffle Mushroom Burger', 26, 'Angus beef patty, smoked gouda, candied bacon, sautéed mushrooms, creamy truffle garlic sauce, brioche.', { m: ['side'], photo: 'burger' }),
          I('lu-basil-chicken-wrap', 'Basil Chicken Avo Wrap', 19, 'Grilled chicken, pesto, bacon, romaine, blue cheese sauce, spinach wrap.', { m: ['side'] }),
          I('lu-roast-beef', 'Roast Beef & Onion Jam', 19, 'Roast beef, onion jam, basil aioli, tomatoes, greens, Swiss cheese, ciabatta.', { m: ['side'] }),
          I('lu-caesar-wrap', 'Chicken Caesar Wrap', 18, 'Grilled chicken, romaine, garlic croutons, bacon, grated parmesan, Caesar dressing, spinach wrap.', { heart: 1, m: ['side'] })
        ])
      ]
    },
    {
      id: 'dinner', name: 'Dinner', when: 'Thursday to Saturday, 5:30 to 10pm', order: false,
      blurb: 'Flatbreads, five hour short rib and honey soy salmon while the sun goes down over the canal.',
      sections: [
        S('di-small', 'Small plates', '', [
          I('di-hot-crab-dip', 'Hot Crab Dip', 19, 'Lump crab, artichokes, tortilla chips.', { heart: 1, diet: ['Shellfish'], photo: 'hot-crab-dip' }),
          I('di-spinach-dip', 'Spinach & Artichoke Dip', 16, 'Creamy sautéed spinach & artichoke, melted cheese, tortilla chips.'),
          I('di-crab-cakes', 'Crab Cakes', 21, 'Pineapple chutney, calypso sauce.'),
          I('di-soup', 'Cajun Chicken & Potato Soup', null, '', { v: [['Cup', 7], ['Bowl', 11]] }),
          I('di-coconut-shrimp', 'Coconut Shrimp', 17, 'Jumbo coconut crusted shrimp, sweet chili sauce.'),
          I('di-mussels', 'Mussels', 22, 'Sautéed in white wine, garlic & lemon, served with toasted ciabatta.'),
          I('di-tacos', 'Tacos', null, 'Greens, pickled onions, guacamole, roasted tomato salsa, cilantro jalapeño crema.', { v: [['Barbacoa beef', 17], ['Grilled shrimp', 19]], photo: 'tacos' })
        ]),
        S('di-salads', 'Salads', '', [
          I('di-signature-salad', 'Mi & B’s Signature Salad', 19, 'Greens, roasted beets, candied walnuts, goat cheese, roasted carrots, craisins, toasted pumpkin seeds. Creamy balsamic or red wine vinaigrette.', { heart: 1, m: ['dressing', 'dinner-salad-add'], diet: ['Tree nuts'], photo: 'signature-salad' }),
          I('di-pesto-caesar', 'Pesto Caesar Salad', 18, 'Romaine, hard boiled egg, garlic croutons, Caesar dressing.', { m: ['dinner-salad-add'], diet: ['Eggs'], photo: 'pesto-caesar' }),
          I('di-cobb', 'Cobb Salad', 18, 'Romaine, cherry tomatoes, bacon, blue cheese, hard boiled egg, honey mustard vinaigrette.', { m: ['dinner-salad-add'], diet: ['Eggs'], photo: 'cobb-salad' })
        ]),
        S('di-flatbreads', 'Flatbreads', 'Add mushrooms, jalapeños, red onions, bacon or pepperoni, +$2 each.', [
          I('di-margherita', 'Pesto Margherita', 18, 'Tomato, basil pesto, vodka sauce.', { m: ['flat-add'] }),
          I('di-hot-honey', 'Hot Honey Pepperoni', 19, 'Mozzarella, deli pepperoni, hot honey drizzle.', { m: ['flat-add'] }),
          I('di-bbq-chicken', 'BBQ Chicken', 19, 'Jalapeño, red onion, BBQ sauce.', { m: ['flat-add'] }),
          I('di-truffle-mushroom', 'Truffle Mushroom', 21, 'Creamy garlic sauce, sautéed mushrooms, arugula, thyme, lemon zest, truffle oil.', { m: ['flat-add'] })
        ]),
        S('di-mains', 'Mains', '', [
          I('di-burger', 'Truffle Mushroom Burger', 26, 'Angus beef patty, smoked gouda, sautéed mushrooms, candied bacon, creamy truffle garlic sauce, brioche. Served with potato wedges.', { heart: 1, photo: 'burger' }),
          I('di-rose', 'Chicken & Shrimp Rosé', 28, 'Jumbo shrimp, grilled chicken, rosé sauce, penne, fresh herbs, grated parmesan.'),
          I('di-half-chicken', 'Roasted Half Chicken', 29, 'Tender roasted half chicken, fresh herb jus. Choice of one side.'),
          I('di-ny-strip', 'NY Strip', 48, '12 oz NY strip, peppercorn cream sauce, choice of two sides.'),
          I('di-short-rib', 'Short Rib', 36, 'Five hour braised short rib, red wine jus, garlic mashed potatoes.', { heart: 1 }),
          I('di-honey-soy-salmon', 'Honey Soy Salmon', 34, 'Sweet and sticky honey soy sauce, jasmine rice, pickled ginger, sesame cucumber salad.'),
          I('di-linguine', 'Short Rib Linguine', 26, 'Slow braised short rib, garlic cream sauce, fresh basil, shaved parmesan.')
        ]),
        S('di-sides', 'Sides', '', [
          I('di-creamed-spinach', 'Creamed Spinach', 8), I('di-carrots', 'Herbed Carrots', 7), I('di-green-beans', 'Sautéed Green Beans', 6), I('di-side-salad', 'Side Salad', 6, 'Green or Caesar.'),
          I('di-mash', 'Garlic Mashed Potatoes', 6), I('di-rice', 'Jasmine Rice', 6), I('di-wedges', 'Potato Wedges', 5, 'Add truffle & parmesan +$2.', { m: ['wedge-add'] })
        ])
      ]
    },
    {
      id: 'drinks', name: 'Drinks', when: 'Available all day', order: false,
      blurb: 'Empress gin and orchids, Kalik on ice, fresh lemonade and Bahamian afternoons.',
      sections: [
        S('dr-signature', 'Signature cocktails', '', [
          I('dr-wild-orchid', 'Wild Orchid', 16, 'Empress gin, elderflower liqueur, lime juice.'),
          I('dr-frisky-whiskey', 'Frisky Whiskey', 14, 'Irish whiskey, amaretto, triple sec, orange juice, lime, brown sugar rim.'),
          I('dr-lychee-sangria', 'Lychee Basil Sangria', 14, 'White wine, lychee juice, vodka, peach schnapps, fresh basil.'),
          I('dr-hibiscus-martini', 'Hibiscus Lychee Martini', 16, 'Vodka, lychee, hibiscus extract, lemon.'),
          I('dr-strawberry-margarita', 'Strawberry Hibiscus Margarita', 14, 'Tequila, hibiscus, strawberry, lime juice.'),
          I('dr-cucumber-elixir', 'Cucumber Lavender Elixir', 16, 'Vodka, lime juice, elderflower liqueur, cucumber juice, lavender, mint.'),
          I('dr-social-butterfly', 'Social Butterfly', 13, 'Vodka, butterfly pea flower, passionfruit juice.'),
          I('dr-moulin-rouge', 'Moulin Rouge Red Sangria', 14, 'Red wine, brandy, blood orange bubbly.')
        ]),
        S('dr-classic', 'Classic cocktails', '', [
          I('dr-old-fashioned', 'Old Fashioned', 16, 'Whiskey, Angostura bitters, simple syrup.'),
          I('dr-mojito', 'Mojito', 13, 'Classic, or passionfruit or strawberry +$1.', { m: ['mojito'] }),
          I('dr-aperol-spritz', 'Aperol Spritz', 15, 'Aperol, prosecco, club soda.'),
          I('dr-french-75', 'French 75', 16, 'Gin, prosecco, lemon juice, simple syrup.'),
          I('dr-mimosa', 'Mimosa', 14, 'Prosecco, orange juice.'),
          I('dr-cosmopolitan', 'Cosmopolitan', 16, 'Vodka, triple sec, lime juice, cranberry juice.'),
          I('dr-sidecar', 'Sidecar', 17, 'Hennessy, triple sec, lemon, simple syrup.'),
          I('dr-margarita', 'Margarita', 14, 'Classic, or spicy or strawberry +$1.', { m: ['margarita'] }),
          I('dr-whiskey-sour', 'Whiskey Sour', 15, 'Whiskey, lemon juice, simple syrup, bitters.'),
          I('dr-irish-coffee', 'Irish Coffee', 14, 'Coffee, whiskey, sugar.'),
          I('dr-bellini', 'Bellini', 14, 'Peach, strawberry or passionfruit.', { m: ['bellini'] }),
          I('dr-lychee-martini', 'Lychee Martini', 16, 'Vodka, lychee juice, lime juice.')
        ]),
        S('dr-mocktails', 'Mocktails', '', [
          I('dr-butterfly-cooler', 'Butterfly Tea Cooler', 8, 'Passionfruit juice, butterfly pea flower tea.', { to: 1 }),
          I('dr-nojito', 'No-jito', 9, 'Mint, lime juice, simple syrup, ginger beer.', { to: 1 }),
          I('dr-grapefruit-fizz', 'Spicy Grapefruit Ginger Fizz', 9, 'Mint, lime juice, jalapeño, grapefruit, ginger beer.', { to: 1 })
        ]),
        S('dr-fresh', 'Freshly made', '', [
          I('dr-lemonade', 'Lemonade', 6, 'Add ginger, lavender or strawberry +$1.', { m: ['lemonade-flavor'], to: 1 }),
          I('dr-iced-tea', 'Iced Tea', 3, 'Sweetened or unsweetened.', { m: ['tea-sweet'], to: 1 }),
          I('dr-arnold-palmer', 'Arnold Palmer', 7, '', { to: 1 }),
          I('dr-orange-juice', 'Fresh Orange Juice', 6, '', { to: 1 })
        ]),
        S('dr-coffee', 'Coffee', '', [
          I('dr-americano', 'Americano', 3, '', { to: 1 }), I('dr-cappuccino', 'Cappuccino', 5, '', { to: 1 }), I('dr-latte', 'Latte', 6, '', { to: 1 }),
          I('dr-espresso', 'Espresso', null, '', { v: [['Single', 3], ['Double', 6]], to: 1 }), I('dr-flavored-latte', 'Flavored Latte', 7, '', { to: 1 })
        ]),
        S('dr-teas', 'Teas', '', [
          I('dr-tea-herbal', 'Herbal Tea', 3, '', { to: 1 }), I('dr-tea-green', 'Green Tea', 3, '', { to: 1 }), I('dr-tea-black', 'Black Tea', 3, '', { to: 1 }),
          I('dr-chai-latte', 'Chai Tea Latte', 5, '', { to: 1 }), I('dr-hot-chocolate', 'Hot Chocolate', 3, '', { to: 1 })
        ]),
        S('dr-beers', 'Beers', '', [
          I('dr-kalik', 'Kalik', 6), I('dr-kalik-light', 'Kalik Light', 6), I('dr-kalik-gold', 'Kalik Gold', 6.5), I('dr-sands', 'Sands', 6),
          I('dr-sands-light', 'Sands Light', 6), I('dr-corona', 'Corona', 7), I('dr-mythos', 'Mythos', 7), I('dr-estrella', 'Estrella', 7)
        ]),
        S('dr-sodas', 'Sodas', '', [
          I('dr-coke', 'Coca Cola', 2.5), I('dr-coke-zero', 'Coke Zero', 2.5), I('dr-diet-coke', 'Diet Coke', 2.5), I('dr-sprite', 'Sprite', 2.5),
          I('dr-ginger-beer', 'Ginger Beer', 2.5), I('dr-ginger-ale', 'Ginger Ale', 2.5), I('dr-club-soda', 'Club Soda', 2.5)
        ]),
        S('dr-water', 'Water', 'Small or large.', [
          I('dr-dasani', 'Dasani', null, '', { v: [['Small', 3], ['Large', 6]] }), I('dr-acqua-panna', 'Acqua Panna', null, '', { v: [['Small', 6], ['Large', 10]] }),
          I('dr-fiji', 'Fiji', null, '', { v: [['Small', 6], ['Large', 10]] }), I('dr-st-bernardo', 'St. Bernardo', null, '', { v: [['Small', 6], ['Large', 10]] }),
          I('dr-san-pellegrino', 'San Pellegrino', null, '', { v: [['Small', 4.5], ['Large', 10]] }), I('dr-perrier', 'Perrier', null, '', { v: [['Small', 6], ['Large', 10]] })
        ]),
        S('dr-other', 'Bottles & juices', '', [
          I('dr-harney-coconut', 'Harney & Sons Coconut Water', 5), I('dr-vita-coco', 'Vita Coco Coconut Water', 4), I('dr-joes-lemonade', 'Joe’s Lemonade', 7),
          I('dr-joes-tea', 'Joe’s Tea', 7), I('dr-bottled-juice', 'Bottled Juices', 4)
        ]),
        S('dr-bubbly', 'Bubbly', 'By the glass or the bottle.', [
          I('dr-cavicchioli', 'Cavicchioli 1928', null, 'Prosecco, Veneto, Italy.', { v: [['Glass', 13], ['Bottle', 55]] }),
          I('dr-jp-chenet', 'J.P. Chenet', null, 'Sparkling demi sec, France.', { v: [['Glass', 11], ['Bottle', 45]] }),
          I('dr-zonin', 'Zonin', null, 'Prosecco, Veneto, Italy.', { v: [['Glass', 13], ['Bottle', 55]] })
        ]),
        S('dr-red', 'Red wine', 'By the glass or the bottle.', [
          I('dr-parallele-rouge', 'Parallèle 45 Organic Rouge', null, 'Côtes du Rhône, red blend, France.', { v: [['Glass', 15], ['Bottle', 65]] }),
          I('dr-josh-pinot', 'Josh Cellars', null, 'Pinot noir, California.', { v: [['Glass', 14], ['Bottle', 60]] }),
          I('dr-josh-reserve', 'Josh Cellars Reserve', null, 'Cabernet sauvignon, North Coast, California.', { v: [['Glass', 16], ['Bottle', 70]] }),
          I('dr-19-crimes', '19 Crimes', null, 'Red blend, South Eastern Australia.', { v: [['Glass', 14], ['Bottle', 60]] }),
          I('dr-house-red', 'House Red Wine', null, 'Cabernet sauvignon, Languedoc, France.', { v: [['Glass', 11], ['Bottle', 45]] })
        ]),
        S('dr-rose', 'Rosé', 'By the glass or the bottle.', [
          I('dr-matua-rose', 'Matua', null, 'Rosé, New Zealand.', { v: [['Glass', 15], ['Bottle', 65]] }),
          I('dr-miraval', 'Miraval', null, 'Côtes de Provence, France.', { v: [['Glass', 16], ['Bottle', 70]] })
        ]),
        S('dr-white', 'White wine', 'By the glass or the bottle.', [
          I('dr-parallele-blanc', 'Parallèle 45 Organic Blanc', null, 'Côtes du Rhône, white blend, France.', { v: [['Glass', 15], ['Bottle', 65]] }),
          I('dr-gabbiano', 'Castello di Gabbiano', null, 'Delle Venezie, DOC, Italy.', { v: [['Glass', 11], ['Bottle', 45]] }),
          I('dr-submission', 'Submission', null, 'Chardonnay, California.', { v: [['Glass', 13], ['Bottle', 55]] }),
          I('dr-matua-sb', 'Matua', null, 'Sauvignon blanc, New Zealand.', { v: [['Glass', 14], ['Bottle', 60]] }),
          I('dr-house-white', 'House White Wine', null, 'Chardonnay, Languedoc, France.', { v: [['Glass', 11], ['Bottle', 45]] })
        ]),
        S('dr-gin', 'Gin', '', [I('dr-beefeater', 'Beefeater', 12), I('dr-empress', 'Empress Indigo', 16), I('dr-calamity', 'Calamity', 13), I('dr-gordons', 'Gordon’s', 11), I('dr-bombay', 'Bombay Sapphire', 14), I('dr-house-gin', 'House Gin', 8)]),
        S('dr-whiskey', 'Whiskey & bourbon', '', [I('dr-rowans', 'Rowan’s Creek', 19), I('dr-jw-black', 'Johnny Walker Black', 18), I('dr-jack', 'Jack Daniels', 14), I('dr-jim-beam', 'Jim Beam', 12), I('dr-bushmills', 'Bushmills', 13), I('dr-canadian-club', 'Canadian Club', 12), I('dr-bear-fight', 'Bear Fight', 17)]),
        S('dr-vodka', 'Vodka', '', [I('dr-360', '360 Eco Luxury', 14), I('dr-absolut', 'Absolut', 13), I('dr-titos', 'Tito’s', 14), I('dr-stoli', 'Stolichnaya', 11), I('dr-house-vodka', 'House Vodka', 9)]),
        S('dr-tequila', 'Tequila', '', [I('dr-cuervo', 'Jose Cuervo', 13), I('dr-house-tequila', 'House Tequila', 10)]),
        S('dr-rum', 'Rum', '', [I('dr-afrohead', 'Afrohead Briland 7yr', 16), I('dr-bacardi-8', 'Bacardi 8yr', 15), I('dr-bacardi-anejo', 'Bacardi Añejo', 12), I('dr-bacardi-white', 'Bacardi White', 11)]),
        S('dr-cognac', 'Cognac & liqueurs', '', [I('dr-hennessy', 'Hennessy', 16), I('dr-aperol', 'Aperol', 13), I('dr-baileys', 'Baileys', 13), I('dr-amaretto', 'Amaretto', 10), I('dr-kahlua', 'Kahlúa', 13)])
      ]
    },
    {
      id: 'catering', name: 'Catering', when: 'Pickup and delivery available', order: false,
      blurb: 'Sandwich platters, family style salads and snack platters for the office, the boat or the back porch.',
      sections: [
        S('ca-platters', 'Sandwich & wrap platters', 'Sandwich platters on Bahamian white or wheat. Wrap platters on spinach wrap. Substitute gluten free wrap, rye or ciabatta +$5.', [
          I('ca-sandwich-platter', 'Sandwich Platter', null, 'Choose your fillings from the list below.', { v: [['Small 12", 16 pieces', 70], ['Large 16", 28 pieces', 120]], photo: 'platter' }),
          I('ca-wrap-platter', 'Wrap Platter', null, 'Choose your fillings from the list below.', { v: [['Small 12", 8 pieces', 65], ['Large 16", 14 pieces', 115]] })
        ]),
        S('ca-salads', 'Family style salads', 'Small is 80 oz, large is 160 oz.', [
          I('ca-signature-salad', 'Mi & B’s Signature Salad', null, 'Greens, roasted beets & carrots, candied walnuts, goat cheese, craisins, toasted pumpkin seeds. Creamy balsamic or red wine vinaigrette.', { v: [['Small', 40], ['Large', 80]], diet: ['Tree nuts'], photo: 'signature-salad' }),
          I('ca-pesto-caesar', 'Pesto Caesar Salad', null, 'Romaine, hard boiled egg, parmesan, garlic croutons, pesto, Caesar dressing.', { v: [['Small', 38], ['Large', 75]], diet: ['Eggs'], photo: 'pesto-caesar' }),
          I('ca-cobb', 'Cobb Salad', null, 'Romaine, tomato, bacon, blue cheese, hard boiled egg, honey mustard vinaigrette.', { v: [['Small', 38], ['Large', 75]], diet: ['Eggs'], photo: 'cobb-salad' }),
          I('ca-green-salad', 'Green Salad', null, 'Greens, tomato, red onion, cucumber, creamy balsamic or red wine vinaigrette.', { v: [['Small', 35], ['Large', 70]] }),
          I('ca-pasta-salad', 'Pasta Salad', null, 'Bowtie pasta, tomatoes, olives, cilantro jalapeño crema.', { v: [['Small', 35], ['Large', 70]] })
        ]),
        S('ca-snacks', 'Snack platters', '', [
          I('ca-fruit', 'Fruit Platter', null, 'A mix of seasonal fruits.', { v: [['Small 12"', 65], ['Large 16"', 130]] }),
          I('ca-cookies', 'Cookie Platter', null, 'Chocolate chip cookies.', { v: [['1 dozen', 24], ['2 dozen', 48]] })
        ])
      ]
    }
  ];

  var SEED = {
    v: 4,
    biz: {
      name: 'Mi & B’s Deli & Bistro', short: 'Mi & B’s',
      addr: ['North Buckner Square', 'Sandyport Olde Towne', 'Nassau, Bahamas'],
      phone: '(242) 819-9918', tel: '+12428199918', email: 'info@miandbs.com',
      maps: 'https://www.google.com/maps/dir/?api=1&destination=Mi+%26+B%27s+Deli+%26+Bistro%2C+Sandyport+Olde+Towne%2C+Nassau%2C+Bahamas',
      social: { instagram: 'https://www.instagram.com/miandbs/', facebook: 'https://www.facebook.com/miandbs', tiktok: 'https://www.tiktok.com/@miandbs' },
      payment: 'Cash, Visa, Mastercard and American Express',
      checkNote: '10% VAT and 15% service charge are added to each check. Please notify us of any known allergies or food restrictions.',
      pickup: 'Collect your order at the counter inside Mi & B’s, North Buckner Square, Sandyport Olde Towne.'
    },
    announce: { on: true, text: 'Weekend brunch by the water, Saturday and Sunday from 9:30am.', link: 'brunch' },
    /* day 0 = Sunday. Times are Nassau wall-clock. From the Hours table on their homepage. */
    hours: {
      week: [
        [['09:30', '15:30']],
        [['08:30', '15:30']], [['08:30', '15:30']], [['08:30', '15:30']],
        [['08:30', '15:30'], ['17:30', '22:00']], [['08:30', '15:30'], ['17:30', '22:00']], [['08:30', '15:30'], ['17:30', '22:00']]
      ],
      /* which menu the kitchen is serving, from their Menus page */
      service: [
        { menu: 'breakfast', days: [1, 2, 3, 4, 5], from: '08:30', to: '11:00' },
        { menu: 'lunch', days: [1, 2, 3, 4, 5], from: '11:00', to: '15:30' },
        { menu: 'brunch', days: [0, 6], from: '09:30', to: '15:30' },
        { menu: 'dinner', days: [4, 5, 6], from: '17:30', to: '22:00' }
      ],
      special: [],   /* [{ id, date:'2026-12-25', name:'Christmas Day', closed:true, periods:[[open,close]] }] */
      closures: [],  /* [{ id, from:'2026-..', to:'2026-..', reason }] */
      notice: { on: false, kind: 'weather', text: '' }
    },
    menus: MENUS,
    mods: MODS,
    featured: ['lu-avocado-smash', 'lu-hot-crab-dip', 'lu-honey-soy-salmon', 'lu-lemon-basil-chicken', 'lu-cubano', 'lu-salmon-bagel'],
    dishOfDay: 'lu-hot-crab-dip',
    /* weekend brunch special — the default is a real dish from their brunch menu */
    special: {
      on: true, title: 'Crab Cake Benny', desc: 'Herbed crab cakes and poached eggs on an English muffin, under a spoonful of hollandaise.',
      price: 23, photo: 'crab-cake-benny', tag: 'This weekend', start: '', end: '', item: 'br-crab-cake-benny'
    },
    home: {
      heroPhoto: 'veranda', stayPhoto: 'veranda', goPhoto: 'sandwich', brunchPhoto: 'berry-bliss', cocktailPhoto: 'cocktail', storyPhoto: 'market',
      heroLine1: 'A little taste', heroLine2: 'of island life.',
      heroSub: 'Fresh flavors, waterfront brunch and handcrafted cocktails in the heart of Sandyport, Nassau.',
      promoOn: true, promoTitle: 'Feeding a crowd?', promoText: 'Sandwich platters from $70, family style salads and cookie platters, for pickup or delivery.', promoLink: 'catering'
    },
    brunchPicks: ['br-berry-bliss', 'br-avocado-smash', 'br-breakfast', 'br-shrimp-grits'],
    brunchPours: ['dr-mimosa', 'dr-bellini', 'dr-latte', 'dr-butterfly-cooler'],
    cateringFillings: [
      ['Ham & Cheddar', 'Maple ham, cheddar, lettuce, tomato, mustard, mayo.'], ['Turkey & Swiss', 'Turkey breast, Swiss, greens, tomato, mayo, mustard.'],
      ['Tuna Salad', 'Albacore tuna salad, greens, tomato.'], ['Chicken Salad', 'Lemon basil chicken salad, greens, tomato.'],
      ['B.L.T.', 'Applewood bacon, smashed avocado, basil aioli, tomato, greens.'], ['Club', 'Turkey, maple ham, applewood bacon, cheddar, tomato, greens, mayo, mustard.'],
      ['Italiana', 'Turkey pepperoni, salami, ham, Swiss, tomato, greens, mustard.'], ['Smokin Turkey', 'Smoked gouda, smashed avocado, garlic herb spread, basil aioli, tomato, greens.'],
      ['Roast Beef & Onion Jam', 'Roast beef, Swiss, basil aioli, tomato, greens.']
    ],
    /* the four moods of the "sunrise to sunset" section: which menu, photo and dishes each one shows */
    dayparts: {
      morning: { menu: 'breakfast', photo: 'breakfast-plate', items: ['bk-signature-breakfast', 'bk-guava-french-toast', 'dr-latte'] },
      midday: { menu: 'lunch', photo: 'harvest-bowl', items: ['lu-club', 'lu-harvest-bowl', 'lu-cubano'] },
      weekend: { menu: 'brunch', photo: 'pancake-stacks', items: ['br-berry-bliss', 'br-shrimp-grits', 'dr-mimosa'] },
      evening: { menu: 'dinner', photo: 'burger', items: ['di-short-rib', 'di-honey-soy-salmon', 'dr-wild-orchid'] }
    },
    cateringTerms: 'Pickup and delivery available. A minimum 50% deposit is required to confirm an order. 10% VAT is added to each invoice.'
  };

  /* demo-only operations data: clearly sample people, never real customers */
  var OPS = {
    seq: 1046,
    orders: [
      { id: 'MB-1043', status: 'new', name: 'Sample guest: Jordan', phone: '(242) 555-0143', placed: -6, pickup: 25, note: 'No onions on the Cubano please.', lines: [{ id: 'lu-cubano', n: 'Cubano', qty: 1, unit: 19, opts: ['Side: Chips'] }, { id: 'lu-hot-crab-dip', n: 'Hot Crab Dip', qty: 1, unit: 19, opts: [] }] },
      { id: 'MB-1044', status: 'preparing', name: 'Sample guest: Priya', phone: '(242) 555-0178', placed: -14, pickup: 10, note: '', lines: [{ id: 'lu-harvest-bowl', n: 'Harvest Bowl', qty: 2, unit: 16, opts: ['Base: Quinoa'] }, { id: 'dr-lemonade', n: 'Lemonade', qty: 2, unit: 7, opts: ['Flavor: Ginger'] }] },
      { id: 'MB-1045', status: 'ready', name: 'Sample guest: Marcus', phone: '(242) 555-0112', placed: -28, pickup: -2, note: 'Will collect from the dock side.', lines: [{ id: 'lu-club', n: 'Club', qty: 1, unit: 18, opts: ['Bread: Bahamian wheat', 'Side: Pasta salad'] }] },
      { id: 'MB-1042', status: 'done', name: 'Sample guest: Elena', phone: '(242) 555-0190', placed: -75, pickup: -50, note: '', lines: [{ id: 'lu-tacos', n: 'Tacos', qty: 1, unit: 19, opts: ['Grilled shrimp'] }, { id: 'dr-butterfly-cooler', n: 'Butterfly Tea Cooler', qty: 1, unit: 8, opts: [] }] }
    ],
    inquiries: [
      { id: 'CQ-207', status: 'new', name: 'Sample inquiry: Harbour View Realty', email: 'events@example.com', phone: '(242) 555-0166', date: 9, guests: 24, occasion: 'Office lunch', prefs: 'Mix of sandwich and wrap platters, one vegetarian option.', budget: '$300 to $500', notes: 'Delivery to Sandyport if possible, 11:45am.', platter: [{ n: 'Sandwich Platter, Large 16", 28 pieces', p: 120, qty: 1 }, { n: 'Wrap Platter, Small 12", 8 pieces', p: 65, qty: 1 }, { n: 'Green Salad, Large', p: 70, qty: 1 }], internal: '', estimate: [] },
      { id: 'CQ-206', status: 'quoted', name: 'Sample inquiry: Dana W.', email: 'dana@example.com', phone: '(242) 555-0121', date: 16, guests: 40, occasion: 'Birthday', prefs: 'Fruit and cookie platters, salads.', budget: '$500 to $800', notes: '', platter: [{ n: 'Fruit Platter, Large 16"', p: 130, qty: 1 }, { n: 'Cookie Platter, 2 dozen', p: 48, qty: 2 }], internal: 'Called back, wants pickup at 2pm.', estimate: [{ n: 'Fruit Platter, Large 16"', p: 130, qty: 1 }, { n: 'Cookie Platter, 2 dozen', p: 48, qty: 2 }, { n: 'Mi & B’s Signature Salad, Large', p: 80, qty: 2 }] }
    ]
  };

  root.MB_SEED = SEED;
  root.MB_OPS_SEED = OPS;
  if (typeof module !== 'undefined' && module.exports) module.exports = { SEED: SEED, OPS: OPS };
})(typeof window !== 'undefined' ? window : globalThis);

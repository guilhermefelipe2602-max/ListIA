import { useState } from 'react';

type Item = {
  id: string;
  name: string;
  quantity: string;
  price: number;
  purchased?: boolean;
  segment?: string;
};

type Result = {
  title: string;
  items: Omit<Item, 'id' | 'purchased'>[];
  total: number;
  perPerson: number;
  recipe?: string[];
};

const sampleRecipes: Record<string, { ingredients: Omit<Item, 'id' | 'purchased'>[]; steps: string[] }> = {
  churrasco: {
    ingredients: [
      { name: 'Picanha', quantity: '2 kg', price: 180 },
      { name: 'Linguiça', quantity: '1.5 kg', price: 45 },
      { name: 'Carvão', quantity: '5 kg', price: 20 },
      { name: 'Pão de alho', quantity: '10 un', price: 24 },
      { name: 'Cerveja', quantity: '24 un', price: 60 },
      { name: 'Sal grosso', quantity: '1 pacote', price: 8 },
      { name: 'Farofa', quantity: '1 kg', price: 12 },
    ],
    steps: [
      'Compre as carnes, bebidas e carvão.',
      'Tempere a carne com sal grosso.',
      'Acenda o churrasco e asse as carnes.',
      'Sirva com pão de alho, farofa e bebidas geladas.',
    ],
  },
};

const categoryEmojis: Record<string, string> = {
  'Hortifruti': '🥬',
  'Grãos': '🌾',
  'Carnes': '🥩',
  'Padaria': '🍞',
  'Bebidas': '🥤',
  'Temperos': '🧂',
  'Churrasco': '🔥',
  'Outros': '📦',
};

const suggestions = [
  '🔥 Churrasco',
  '🎂 Aniversário',
  '☕ Café da manhã',
  '🍝 Jantar italiano',
];

function buildResult(query: string): Result {
  const lower = query.toLowerCase();
  const peopleMatch = query.match(/(\d+) pessoas|para (\d+)/i);
  const people = peopleMatch ? Number(peopleMatch[1] ?? peopleMatch[2]) : 4;

  if (lower.includes('churrasco')) {
    const recipe = sampleRecipes.churrasco;
    const total = recipe.ingredients.reduce((sum, item) => sum + item.price, 0);
    return {
      title: 'Churrasco para ' + people + ' pessoas',
      items: recipe.ingredients,
      total,
      perPerson: Number((total / Math.max(people, 1)).toFixed(2)),
      recipe: recipe.steps,
    };
  }

  if (lower.includes('receita')) {
    const defaultItems: Omit<Item, 'id' | 'purchased'>[] = [
      { name: 'Farinha de trigo', quantity: '500 g', price: 12 },
      { name: 'Ovos', quantity: '4 un', price: 6 },
      { name: 'Leite', quantity: '1 L', price: 5 },
      { name: 'Óleo', quantity: '50 ml', price: 4 },
      { name: 'Açúcar', quantity: '100 g', price: 3 },
    ];
    const total = defaultItems.reduce((sum, item) => sum + item.price, 0);
    return {
      title: 'Receita e lista de compra',
      items: defaultItems,
      total,
      perPerson: Number((total / Math.max(people, 1)).toFixed(2)),
      recipe: [
        'Misture os ingredientes secos.',
        'Adicione os líquidos e mexa até homogeneizar.',
        'Asse em forno pré-aquecido a 180°C por 35 minutos.',
      ],
    };
  }

  const items: Omit<Item, 'id' | 'purchased'>[] = [
    { name: 'Arroz', quantity: '2 kg', price: 18 },
    { name: 'Feijão', quantity: '1 kg', price: 10 },
    { name: 'Macarrão', quantity: '1 kg', price: 8 },
    { name: 'Leite', quantity: '1 L', price: 5 },
    { name: 'Pão', quantity: '10 un', price: 6 },
  ];
  const total = items.reduce((sum, item) => sum + item.price, 0);
  return {
    title: 'Sugestão de lista de compras',
    items,
    total,
    perPerson: Number((total / Math.max(people, 1)).toFixed(2)),
  };
}

function uid() {
  return Math.random().toString(36).slice(2, 9);
}

function guessSegment(name: string) {
  const n = name.toLowerCase();
  if (/picanha|linguiça|carne|frango|costela|bife/.test(n)) return 'Carnes';
  if (/arroz|feijão|macarrão|massa|lentilha|grão/.test(n)) return 'Grãos';
  if (/banana|maçã|maca|laranja|tomate|alface|batata|cebola|frutas|horta|hortifruti/.test(n)) return 'Hortifruti';
  if (/cerveja|refrigerante|suco|vinho|bebida|água|agua/.test(n)) return 'Bebidas';
  if (/pão|pao|pão de alho|bolo|padaria|pao de|torrada/.test(n)) return 'Padaria';
  if (/carvão|carvao|grelha|churrasco/.test(n)) return 'Churrasco';
  if (/sal|açúcar|acúcar|acucar|óleo|oleo|farinha|tempero/.test(n)) return 'Temperos';
  return 'Outros';
}

function App() {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<Result | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [peopleCount, setPeopleCount] = useState(4);
  const [loading, setLoading] = useState(false);
  const [newName, setNewName] = useState('');
  const [newQty, setNewQty] = useState('1 un');
  const [newPrice, setNewPrice] = useState('0');

  const handleChipClick = (chip: string) => {
    const text = chip.replace(/^[^\s]+ /, '');
    setQuery(text);
  };

  const handleGenerate = async () => {
    if (!query.trim()) return;
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    const res = buildResult(query);
    setResult(res);
    const newItems = res.items.map((it) => ({
      ...it,
      id: uid(),
      purchased: false,
      segment: guessSegment(it.name),
    }));
    setItems(newItems);
    setLoading(false);
  };

  const handleAddItem = () => {
    if (!newName.trim()) return;
    const price = Number(Number(newPrice || 0).toFixed(2));
    const it: Item = {
      id: uid(),
      name: newName.trim(),
      quantity: newQty || '1 un',
      price,
      purchased: false,
      segment: guessSegment(newName.trim()),
    };
    setItems((s) => [it, ...s]);
    setNewName('');
    setNewQty('1 un');
    setNewPrice('0');
  };

  const handleDelete = (id: string) => {
    setItems((s) => s.filter((i) => i.id !== id));
  };

  const togglePurchased = (id: string) => {
    setItems((s) => s.map((i) => (i.id === id ? { ...i, purchased: !i.purchased } : i)));
  };

  const handleNewList = () => {
    setResult(null);
    setItems([]);
    setQuery('');
  };

  const handleCopyList = () => {
    const text = items
      .map((it) => `${it.purchased ? '✓' : '○'} ${it.name} - ${it.quantity} (R$ ${it.price.toFixed(2)})`)
      .join('\n');
    navigator.clipboard.writeText(text);
    alert('Lista copiada para a área de transferência!');
  };

  const total = items.reduce((sum, it) => sum + it.price, 0);
  const totalPurchased = items.filter((i) => i.purchased).reduce((sum, it) => sum + it.price, 0);
  const totalRemaining = total - totalPurchased;

  const unpurchasedItems = items.filter((i) => !i.purchased);
  const purchasedItems = items.filter((i) => i.purchased);
  const sortedItems = [...unpurchasedItems, ...purchasedItems];

  const groupBySegment = (itemsToGroup: Item[]) => {
    const grouped: Record<string, Item[]> = {};
    itemsToGroup.forEach((it) => {
      const seg = it.segment || guessSegment(it.name);
      if (!grouped[seg]) grouped[seg] = [];
      grouped[seg].push(it);
    });
    return grouped;
  };

  return (
    <div className="app-shell">
      {/* Header */}
      <header className="topbar">
        <div className="logo">
          List<span className="logo-ia">IA</span>
        </div>
      </header>

      <main>
        {/* Hero — sempre visível */}
        <section className="hero-section">
          <h1 className="hero-title">O que você quer preparar?</h1>
          <p className="hero-subtitle">Descreva um evento, receita ou ocasião e a IA monta sua lista</p>

          <div className="input-group">
            <textarea
              className="input-textarea"
              placeholder="Ex: Churrasco para 10 pessoas, Bolo de chocolate, Almoço de domingo..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && !loading && handleGenerate()}
            />

            <div className="controls-row">
              <div className="people-input">
                <label htmlFor="people">Pessoas:</label>
                <input
                  id="people"
                  type="number"
                  min="1"
                  value={peopleCount}
                  onChange={(e) => setPeopleCount(Math.max(1, Number(e.target.value || 1)))}
                />
              </div>

              <button
                className="btn-generate"
                onClick={handleGenerate}
                disabled={loading || !query.trim()}
              >
                {loading ? (
                  <>
                    <div className="loading-dots">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                    Montando...
                  </>
                ) : (
                  <>Gerar lista →</>
                )}
              </button>
            </div>

            <div className="suggestions-chips">
              {suggestions.map((chip) => (
                <button
                  key={chip}
                  className="chip"
                  onClick={() => handleChipClick(chip)}
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Resultado — aparece abaixo do hero após gerar */}
        {result && (
          <section className="result-section">
            <div className="result-header">
              <div className="result-title-group">
                <h2 className="result-title">{result.title}</h2>
                <span className="result-badge">{items.length} itens</span>
              </div>
              <div className="result-actions">
                <button className="btn-secondary" onClick={handleNewList}>Nova lista</button>
                <button className="btn-secondary" onClick={handleCopyList}>Copiar</button>
              </div>
            </div>

            {(() => {
              const order = ['Hortifruti', 'Grãos', 'Carnes', 'Padaria', 'Bebidas', 'Temperos', 'Churrasco', 'Outros'];
              const grouped = groupBySegment(sortedItems);
              const otherKeys = Object.keys(grouped).filter((k) => !order.includes(k));
              const segments = [...order.filter((s) => grouped[s]), ...otherKeys];

              return (
                <div>
                  {segments.map((seg) => (
                    <div key={seg} className="category-card">
                      <div className="category-header">
                        <span className="category-icon">{categoryEmojis[seg] || '📦'}</span>
                        {seg}
                      </div>
                      <ul className="shopping-list">
                        {grouped[seg].map((item) => (
                          <li
                            key={item.id}
                            className={`shopping-item ${item.purchased ? 'purchased' : ''}`}
                          >
                            <label className="item-checkbox">
                              <input
                                type="checkbox"
                                checked={item.purchased || false}
                                onChange={() => togglePurchased(item.id)}
                              />
                            </label>
                            <div className="item-info">
                              <div className="item-name">{item.name}</div>
                              <div className="item-meta">{item.quantity}</div>
                            </div>
                            <div className="item-price">R$ {item.price.toFixed(2)}</div>
                            <button
                              className="btn-secondary"
                              onClick={() => handleDelete(item.id)}
                              style={{ padding: '6px 10px', fontSize: '12px' }}
                            >
                              ×
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              );
            })()}

            {/* Resumo financeiro */}
            <div className="summary-bar">
              <div className="metric-card">
                <div className="metric-label">Total</div>
                <div className="metric-value">R$ {total.toFixed(2)}</div>
              </div>
              <div className="metric-card">
                <div className="metric-label">Comprado</div>
                <div className="metric-value">R$ {totalPurchased.toFixed(2)}</div>
              </div>
              <div className="metric-card">
                <div className="metric-label">Restante</div>
                <div className="metric-value">R$ {totalRemaining.toFixed(2)}</div>
              </div>
              <div className="metric-card">
                <div className="metric-label">Por pessoa</div>
                <div className="metric-value">R$ {(total / Math.max(1, peopleCount)).toFixed(2)}</div>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;

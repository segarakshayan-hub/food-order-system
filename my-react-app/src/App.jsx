import { useMemo, useState } from 'react'
import './App.css'
import { supabase } from './assets/lib/supabaseClient.js'

const menuItems = [
  {
    id: 'smash-burger',
    name: 'Classic Smash',
    description: 'Smashed beef, cheddar, pickles, house sauce',
    category: 'Burgers',
    price: 249,
    rating: '4.9',
    emoji: '🍔',
    badge: 'Bestseller',
    tint: '#ffe6c7',
  },
  {
    id: 'crispy-chicken',
    name: 'Crispy Chicken',
    description: 'Crispy chicken, slaw, spicy mayo',
    category: 'Burgers',
    price: 279,
    rating: '4.8',
    emoji: '🍗',
    badge: 'Crispy',
    tint: '#ffe0dc',
  },
  {
    id: 'garden-stack',
    name: 'Garden Stack',
    description: 'Grilled veggie patty, lettuce, tomato, herb mayo',
    category: 'Burgers',
    price: 219,
    rating: '4.7',
    emoji: '🥬',
    badge: 'Veg',
    tint: '#e3f2d9',
  },
  {
    id: 'pepperoni-pizza',
    name: 'Pepperoni Party',
    description: 'Loaded pepperoni, mozzarella, tomato sauce',
    category: 'Pizza',
    price: 399,
    rating: '4.9',
    emoji: '🍕',
    badge: 'Fan favourite',
    tint: '#ffe8c9',
  },
  {
    id: 'margherita',
    name: 'Margherita Melt',
    description: 'Mozzarella, basil, slow-cooked tomato',
    category: 'Pizza',
    price: 349,
    rating: '4.8',
    emoji: '🍕',
    badge: 'Veg',
    tint: '#e5f0d7',
  },
  {
    id: 'loaded-fries',
    name: 'Loaded Fries',
    description: 'Golden fries, cheese sauce, spring onion',
    category: 'Sides',
    price: 159,
    rating: '4.8',
    emoji: '🍟',
    badge: 'Shareable',
    tint: '#fff0bd',
  },
  {
    id: 'lava-cake',
    name: 'Choco Lava Cake',
    description: 'Warm chocolate cake with a gooey centre',
    category: 'Sides',
    price: 129,
    rating: '4.9',
    emoji: '🍰',
    badge: 'Sweet treat',
    tint: '#f5e1df',
  },
  {
    id: 'lemon-fizz',
    name: 'Lemon Fizz',
    description: 'Fresh lemon, mint, sparkling soda',
    category: 'Drinks',
    price: 89,
    rating: '4.6',
    emoji: '🍋',
    badge: 'Refreshing',
    tint: '#edf3c6',
  },
]

const categories = ['All', 'Burgers', 'Pizza', 'Sides', 'Drinks']
const formatPrice = (amount) => `₹${amount.toLocaleString('en-IN')}`

function App() {
  const [activeCategory, setActiveCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [cart, setCart] = useState({})
  const [orderType, setOrderType] = useState('delivery')
  const [customer, setCustomer] = useState({ name: '', phone: '', address: '' })
  const [lastOrder, setLastOrder] = useState(null)
  const [orderError, setOrderError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase()
    return menuItems.filter((item) => {
      const matchesCategory = activeCategory === 'All' || item.category === activeCategory
      const matchesSearch =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query)
      return matchesCategory && matchesSearch
    })
  }, [activeCategory, search])

  const cartItems = menuItems
    .filter((item) => cart[item.id])
    .map((item) => ({ ...item, quantity: cart[item.id] }))
  const itemCount = cartItems.reduce((total, item) => total + item.quantity, 0)
  const subtotal = cartItems.reduce((total, item) => total + item.price * item.quantity, 0)
  const deliveryFee = orderType === 'delivery' && subtotal > 0 && subtotal < 499 ? 39 : 0
  const total = subtotal + deliveryFee

  function addToCart(itemId) {
    setCart((currentCart) => ({
      ...currentCart,
      [itemId]: (currentCart[itemId] ?? 0) + 1,
    }))
  }

  function changeQuantity(itemId, amount) {
    setCart((currentCart) => {
      const nextQuantity = (currentCart[itemId] ?? 0) + amount
      if (nextQuantity <= 0) {
        const nextCart = { ...currentCart }
        delete nextCart[itemId]
        return nextCart
      }
      return { ...currentCart, [itemId]: nextQuantity }
    })
  }

  function handleCustomerChange(event) {
    setCustomer((currentCustomer) => ({
      ...currentCustomer,
      [event.target.name]: event.target.value,
    }))
  }

  async function placeOrder(event) {
    event.preventDefault()
    if (cartItems.length === 0) return

    if (!supabase) {
      setOrderError('Supabase is not configured. Check the project URL and publishable key.')
      return
    }

    setIsSubmitting(true)
    setOrderError('')

    try {
      const { error } = await supabase.from('orders').insert({
        customer_name: customer.name.trim(),
        phone: customer.phone.trim(),
        delivery_address: orderType === 'delivery' ? customer.address.trim() : null,
        order_type: orderType,
        items: cartItems.map(({ id, name, price, quantity }) => ({
          menu_item_id: id,
          name,
          unit_price: price,
          quantity,
        })),
        subtotal,
        delivery_fee: deliveryFee,
        total,
      })

      if (error) throw error

      setLastOrder({ itemCount, total, orderType })
      setCart({})
    } catch (error) {
      setOrderError(
        error instanceof Error ? error.message : 'Could not save your order. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="storefront">
      <header className="topbar">
        <a className="brand" href="#" aria-label="Bun & Board home">
          <span className="brand-mark" aria-hidden="true">B</span>
          <span>BUN<span className="brand-amp">&</span>BOARD</span>
        </a>
        <nav className="top-nav" aria-label="Main navigation">
          <a className="nav-link active" href="#menu">Menu</a>
          <a className="nav-link" href="#our-promise">Our promise</a>
        </nav>
        <a className="header-cart" href="#order-cart">
          <span aria-hidden="true">🛍</span>
          <span>Your order</span>
          <span className="cart-count">{itemCount}</span>
        </a>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow"><span className="eyebrow-dot" /> FRESH OFF THE GRILL</p>
          <h1>Big cravings.<br /><span>Good choices.</span></h1>
          <p className="hero-description">
            Your feel-good favourites, made fresh and delivered with a little extra love.
          </p>
          <a className="primary-link" href="#menu">Explore the menu <span aria-hidden="true">→</span></a>
          <div className="hero-proof">
            <span className="proof-avatars" aria-hidden="true"><i>😊</i><i>😋</i><i>🤩</i></span>
            <span><strong>4.9/5</strong> from hungry locals</span>
          </div>
        </div>
        <div className="hero-art" aria-label="Burger and fries illustration">
          <div className="hero-sun" />
          <span className="hero-spark spark-one">✦</span>
          <span className="hero-spark spark-two">✦</span>
          <div className="hero-food">🍔</div>
          <div className="hero-fries">🍟</div>
          <div className="delivery-bubble"><span>⚡</span><strong>25–35 min</strong><small>at your door</small></div>
          <div className="hero-note">Made fresh<br />every order</div>
        </div>
      </section>

      <section className="benefit-strip" id="our-promise" aria-label="Our promises">
        <div><span className="benefit-icon">🥬</span><span><strong>Fresh ingredients</strong><small>Good food starts here</small></span></div>
        <div><span className="benefit-icon">🔥</span><span><strong>Made to order</strong><small>Never sitting around</small></span></div>
        <div><span className="benefit-icon">🚴</span><span><strong>Fast delivery</strong><small>Hot food, happy you</small></span></div>
      </section>

      <section className="menu-layout" id="menu">
        <div className="menu-main">
          <div className="menu-heading">
            <div>
              <p className="eyebrow">THE GOOD STUFF</p>
              <h2>Find your new favourite</h2>
            </div>
            <label className="search-box">
              <span aria-hidden="true">⌕</span>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search the menu"
                aria-label="Search menu"
              />
            </label>
          </div>

          <div className="category-list" role="group" aria-label="Filter menu by category">
            {categories.map((category) => (
              <button
                className={`category-button${activeCategory === category ? ' selected' : ''}`}
                key={category}
                onClick={() => setActiveCategory(category)}
                type="button"
              >
                {category}
              </button>
            ))}
          </div>

          {filteredItems.length > 0 ? (
            <div className="menu-grid">
              {filteredItems.map((item) => (
                <article className="food-card" key={item.id}>
                  <div className="food-art" style={{ backgroundColor: item.tint }}>
                    <span className="food-badge">{item.badge}</span>
                    <span className="food-emoji" aria-hidden="true">{item.emoji}</span>
                    <span className="food-rating">★ {item.rating}</span>
                  </div>
                  <div className="food-details">
                    <div className="food-title-row">
                      <h3>{item.name}</h3>
                      <span className="food-price">{formatPrice(item.price)}</span>
                    </div>
                    <p>{item.description}</p>
                    <button className="add-button" onClick={() => addToCart(item.id)} type="button">
                      <span aria-hidden="true">+</span> Add to order
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="empty-search">Nothing on the menu matches “{search}”. Try another search.</p>
          )}
        </div>

        <aside className="order-panel" id="order-cart" aria-labelledby="order-title">
          <div className="order-panel-heading">
            <div>
              <p className="eyebrow">MADE FOR YOU</p>
              <h2 id="order-title">Your order <span className="order-count">{itemCount}</span></h2>
            </div>
            <span className="bag-icon" aria-hidden="true">🛍</span>
          </div>

          {lastOrder && (
            <div className="order-success" role="status" aria-live="polite">
              <span className="success-check">✓</span>
              <div>
                <strong>Order saved to Supabase!</strong>
                <small>{lastOrder.itemCount} items · {formatPrice(lastOrder.total)} · {lastOrder.orderType}</small>
              </div>
            </div>
          )}

          {cartItems.length > 0 ? (
            <div className="cart-items">
              {cartItems.map((item) => (
                <div className="cart-item" key={item.id}>
                  <span className="cart-item-emoji" aria-hidden="true">{item.emoji}</span>
                  <div className="cart-item-info">
                    <strong>{item.name}</strong>
                    <small>{formatPrice(item.price * item.quantity)}</small>
                  </div>
                  <div className="quantity-control" aria-label={`${item.name} quantity`}>
                    <button onClick={() => changeQuantity(item.id, -1)} type="button" aria-label={`Remove one ${item.name}`}>−</button>
                    <span>{item.quantity}</span>
                    <button onClick={() => changeQuantity(item.id, 1)} type="button" aria-label={`Add one ${item.name}`}>+</button>
                  </div>
                </div>
              ))}

              <form className="checkout-form" onSubmit={placeOrder}>
                <div className="order-type-toggle" role="group" aria-label="Order type">
                  <button
                    className={orderType === 'delivery' ? 'chosen' : ''}
                    onClick={() => setOrderType('delivery')}
                    type="button"
                  >
                    🚴 Delivery
                  </button>
                  <button
                    className={orderType === 'pickup' ? 'chosen' : ''}
                    onClick={() => setOrderType('pickup')}
                    type="button"
                  >
                    🛍 Pickup
                  </button>
                </div>
                <label className="checkout-field">
                  Your name
                  <input name="name" value={customer.name} onChange={handleCustomerChange} placeholder="Name for the order" required />
                </label>
                <label className="checkout-field">
                  Phone number
                  <input name="phone" type="tel" value={customer.phone} onChange={handleCustomerChange} placeholder="Contact number" required />
                </label>
                {orderType === 'delivery' && (
                  <label className="checkout-field">
                    Delivery address
                    <textarea name="address" value={customer.address} onChange={handleCustomerChange} placeholder="Where should we bring it?" rows="2" required />
                  </label>
                )}
                <div className="price-breakdown">
                  <div><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
                  <div><span>{orderType === 'delivery' ? 'Delivery' : 'Pickup'}</span><span>{deliveryFee ? formatPrice(deliveryFee) : 'Free'}</span></div>
                  {orderType === 'delivery' && subtotal > 0 && subtotal < 499 && (
                    <p className="delivery-hint">Add {formatPrice(499 - subtotal)} more for free delivery.</p>
                  )}
                  <div className="total-row"><strong>Total</strong><strong>{formatPrice(total)}</strong></div>
                </div>
                {orderError && <p className="order-error" role="alert">{orderError}</p>}
                <button className="place-order-button" type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Saving order...' : 'Place order'} <span aria-hidden="true">→</span>
                </button>
                <p className="demo-note">Order details are saved to Supabase. This demo does not send kitchen notifications.</p>
              </form>
            </div>
          ) : (
            <div className="empty-cart">
              <span className="empty-cart-emoji" aria-hidden="true">🍔</span>
              <strong>Your order is looking hungry</strong>
              <p>Add a favourite from the menu to get started.</p>
              <a href="#menu">Browse the menu <span aria-hidden="true">→</span></a>
            </div>
          )}
        </aside>
      </section>

      <footer className="site-footer">
        <a className="brand footer-brand" href="#" aria-label="Bun & Board home">
          <span className="brand-mark" aria-hidden="true">B</span>
          <span>BUN<span className="brand-amp">&</span>BOARD</span>
        </a>
        <span>Good food, good mood. <span aria-hidden="true">♥</span></span>
        <span>Frontend ordering demo</span>
      </footer>
    </main>
  )
}

export default App

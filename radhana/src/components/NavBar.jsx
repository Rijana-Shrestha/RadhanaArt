import { ShoppingCart, User, LogOut, Search, X } from 'lucide-react'
import React, { useState, useEffect, useRef, useContext } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { CartContext } from '../context/CartContext'
import { AuthContext } from '../context/AuthContext'
import { ProductContext } from '../context/ProductsContext'

const NavBar = () => {
  const { getCartTotal, getCartCount } = useContext(CartContext)
  const { user, isLoggedIn, logout, loading } = useContext(AuthContext)
  const { fetchProducts } = useContext(ProductContext)
  const [showProfileMenu, setShowProfileMenu] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const isActive = (path) => location.pathname === path

  // Search state
  const [searchQuery, setSearchQuery] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [allProducts, setAllProducts] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [searchHistory, setSearchHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem('searchHistory') || '[]') }
    catch { return [] }
  })
  const searchRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    fetchProducts().then(data => {
      if (Array.isArray(data)) setAllProducts(data)
    }).catch(() => {})
  }, [])

  useEffect(() => {
    const handler = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  useEffect(() => {
    if (searchQuery.trim().length === 0) { setSuggestions([]); return }
    const q = searchQuery.toLowerCase()
    const matched = allProducts
      .filter(p => p.name?.toLowerCase().includes(q) || p.category?.toLowerCase().includes(q))
      .slice(0, 6)
    setSuggestions(matched)
  }, [searchQuery, allProducts])

  const saveToHistory = (term) => {
    if (!term.trim()) return
    const updated = [term, ...searchHistory.filter(h => h !== term)].slice(0, 8)
    setSearchHistory(updated)
    localStorage.setItem('searchHistory', JSON.stringify(updated))
  }

  const clearHistory = () => {
    setSearchHistory([])
    localStorage.removeItem('searchHistory')
  }

  const handleSearch = (term) => {
    const q = term || searchQuery
    if (!q.trim()) return
    saveToHistory(q.trim())
    setShowSuggestions(false)
    setSearchQuery(q)
    navigate('/products?search=' + encodeURIComponent(q.trim()))
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSearch()
    if (e.key === 'Escape') setShowSuggestions(false)
  }

  const showingHistory = searchQuery.trim().length === 0 && searchHistory.length > 0

  return (
    <div className='w-full'>
      <style>{`
        @keyframes marquee { 0% { transform: translateX(100%); } 100% { transform: translateX(-100%); } }
        .marquee { animation: marquee 50s linear infinite; white-space: nowrap; }
        .suggestion-item:hover { background-color: #f0f4ff; }
      `}</style>

      <div className='bg-yellow-400 text-sm py-2 px-4 overflow-hidden'>
        <p className='marquee'>
          🛍️ Premium Products | 🎁 Perfect Gifts | 📞 +977 9823939106 | 🚚 Fast Delivery Kathmandu | 💳 eSewa - Khalti - FonePay Accepted | ⚡ Premium Laser Engraving | 🎨 Custom Wooden & Acrylic Products
        </p>
      </div>

      <div className='flex items-center justify-between px-6 py-4 bg-white shadow-md'>
        <Link to="/" className='flex items-center gap-3 flex-shrink-0'>
          <img src='/fonts/assets/Logo.png' alt='Radhana Art Logo' className='w-15 h-15 object-cover rounded' />
          <div className='flex flex-col'>
            <h1 className='font-bold text-lg text-gray-800'>Radhana Art</h1>
            <p className='text-xs text-gray-600'>Laser Engraving - Kathmandu</p>
          </div>
        </Link>

        {/* Search Bar with Suggestions */}
        <div className='flex-1 mx-8 relative' ref={searchRef}>
          <div className={`flex gap-2 bg-[#F9FAFB] p-1 rounded-xl border-2 transition-all ${showSuggestions ? 'border-blue-600 bg-blue-50' : 'border-gray-300'}`}>
            <input
              ref={inputRef}
              type='text'
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setShowSuggestions(true) }}
              onFocus={() => setShowSuggestions(true)}
              onKeyDown={handleKeyDown}
              placeholder='Search products, categories...'
              className='flex-1 px-4 py-2 bg-transparent rounded-lg focus:outline-none text-gray-700'
            />
            {searchQuery && (
              <button onClick={() => { setSearchQuery(''); setSuggestions([]); inputRef.current?.focus() }} className='text-gray-400 hover:text-gray-600 px-1'>
                <X size={16} />
              </button>
            )}
            <button onClick={() => handleSearch()} className='bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 font-semibold flex items-center gap-2'>
              <Search size={16} />Search
            </button>
          </div>

          {showSuggestions && (showingHistory || suggestions.length > 0) && (
            <div className='absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-2xl border border-gray-200 z-50 overflow-hidden'>
              {showingHistory && (
                <div>
                  <div className='flex items-center justify-between px-4 py-2 border-b border-gray-100'>
                    <span className='text-xs font-semibold text-gray-500 uppercase tracking-wide'>Search History</span>
                    <button onClick={clearHistory} className='text-xs text-blue-600 hover:text-blue-800 font-medium'>CLEAR</button>
                  </div>
                  {searchHistory.map((term, i) => (
                    <button key={i} onClick={() => handleSearch(term)} className='suggestion-item w-full text-left px-4 py-3 text-sm text-gray-700 flex items-center gap-3 border-b border-gray-50 last:border-0'>
                      <Search size={14} className='text-gray-400 flex-shrink-0' />
                      <span>{term}</span>
                    </button>
                  ))}
                </div>
              )}
              {suggestions.length > 0 && (
                <div>
                  {searchHistory.length > 0 && searchQuery && (
                    <div className='px-4 py-2 border-b border-gray-100'>
                      <span className='text-xs font-semibold text-gray-500 uppercase tracking-wide'>Products</span>
                    </div>
                  )}
                  {suggestions.map((product) => (
                    <button
                      key={product._id || product.id}
                      onClick={() => { saveToHistory(product.name); setShowSuggestions(false); setSearchQuery(product.name); navigate('/products?search=' + encodeURIComponent(product.name)) }}
                      className='suggestion-item w-full text-left px-4 py-3 flex items-center gap-3 border-b border-gray-50 last:border-0'
                    >
                      <div className='w-10 h-10 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0'>
                        <img src={product.imageUrls?.[0] || product.images?.[0]} alt={product.name} className='w-full h-full object-cover' onError={(e) => e.target.style.display = 'none'} />
                      </div>
                      <div className='flex-1 min-w-0'>
                        <p className='text-sm font-medium text-gray-800 truncate'>{product.name}</p>
                        <p className='text-xs text-blue-600'>{product.category}</p>
                      </div>
                      <span className='text-sm font-bold text-red-600 flex-shrink-0'>Rs. {product.price}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className='flex items-center gap-4 ml-4'>
          {loading ? (
            <div className='flex items-center gap-2 bg-gray-300 rounded-full px-3 py-2 animate-pulse w-32 h-10'>
              <div className='w-6 h-6 bg-gray-400 rounded-full'></div>
              <div className='w-16 h-3 bg-gray-400 rounded'></div>
            </div>
          ) : isLoggedIn && user ? (
            <div className='relative'>
              <button onClick={() => setShowProfileMenu(!showProfileMenu)} className='flex items-center gap-2 bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-full px-3 py-2 hover:from-blue-600 hover:to-blue-700 transition'>
                {user.profileImageUrl ? (<img src={user.profileImageUrl} alt={user.name} className='w-6 h-6 rounded-full object-cover' />) : (<User size={20} />)}
                <span className='text-sm font-medium max-w-[80px] truncate'>{user.name}</span>
              </button>
              {showProfileMenu && (
                <div className='absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-50'>
                  <div className='px-4 py-2 border-b border-gray-200'>
                    <p className='text-sm font-bold text-gray-800'>{user.name}</p>
                    <p className='text-xs text-gray-600'>{user.email}</p>
                  </div>
                  <Link to='/profile' onClick={() => setShowProfileMenu(false)} className='block px-4 py-2 text-sm text-gray-700 hover:bg-blue-50'>View Profile</Link>
                  {user.roles && user.roles.includes('ADMIN') && (
                    <Link to='/admin-dashboard' onClick={() => setShowProfileMenu(false)} className='block px-4 py-2 text-sm text-purple-700 hover:bg-purple-50 font-semibold'>📊 Admin Dashboard</Link>
                  )}
                  <button onClick={() => { logout(); setShowProfileMenu(false); navigate('/login') }} className='w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2'>
                    <LogOut size={16} /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : !loading && (
            <button onClick={() => navigate("/login")} className='text-gray-700 bg-gray-200 rounded-full p-1 text-2xl hover:text-blue-600'>
              <User size={24} />
            </button>
          )}
          <a href='https://wa.me/9779823939106' target='_blank' rel='noopener noreferrer' className='text-green-600 font-semibold hover:text-green-700'>+977-9823939106</a>
          <div className='relative'>
            <button onClick={() => navigate("/cart")} className='text-gray-700 text-2xl hover:text-blue-600'><ShoppingCart size={24} /></button>
            {getCartCount() > 0 && <span className='bg-red-600 absolute -top-3 left-3 rounded-full px-2 text-[15px] text-white'>{getCartCount()}</span>}
          </div>
        </div>
      </div>

      <div className='flex justify-center gap-8 px-6 py-3 bg-white border-b border-gray-200'>
        <Link to='/' className={`font-semibold transition-colors ${isActive('/') ? 'text-red-500 border-b-2 border-red-500 pb-2' : 'text-gray-700 hover:text-red-500'}`}>Home</Link>
        <Link to='/products' className={`font-semibold transition-colors ${isActive('/products') ? 'text-red-500 border-b-2 border-red-500 pb-2' : 'text-gray-700 hover:text-red-500'}`}>Products</Link>
        <Link to='/gallery' className={`font-semibold transition-colors ${isActive('/gallery') ? 'text-red-500 border-b-2 border-red-500 pb-2' : 'text-gray-700 hover:text-red-500'}`}>Gallery</Link>
        <Link to='/about' className={`font-semibold transition-colors ${isActive('/about') ? 'text-red-500 border-b-2 border-red-500 pb-2' : 'text-gray-700 hover:text-red-500'}`}>About Us</Link>
        <Link to='/faq' className={`font-semibold transition-colors ${isActive('/faq') ? 'text-red-500 border-b-2 border-red-500 pb-2' : 'text-gray-700 hover:text-red-500'}`}>FAQ</Link>
        <Link to='/contact' className={`font-semibold transition-colors ${isActive('/contact') ? 'text-red-500 border-b-2 border-red-500 pb-2' : 'text-gray-700 hover:text-red-500'}`}>Contact</Link>
      </div>
    </div>
  )
}

export default NavBar

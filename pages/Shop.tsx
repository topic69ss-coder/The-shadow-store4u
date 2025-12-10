import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Product } from '../types';
import { getProducts } from '../services/db';

const Shop: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [filtered, setFiltered] = useState<Product[]>([]);
  const [searchParams, setSearchParams] = useSearchParams();
  
  const activeCategory = searchParams.get('category') || 'All';

  useEffect(() => {
    getProducts().then(data => {
      setProducts(data);
      setFiltered(data);
    });
  }, []);

  useEffect(() => {
    if (activeCategory === 'All') {
      setFiltered(products);
    } else {
      setFiltered(products.filter(p => p.category === activeCategory));
    }
  }, [activeCategory, products]);

  const categories = ['All', 'T-Shirts', 'Shirts', 'Pants', 'Accessories'];

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row gap-12">
        {/* Sidebar */}
        <div className="w-full md:w-64 flex-shrink-0">
          <h3 className="text-xl font-bold mb-6">Categories</h3>
          <ul className="space-y-3">
            {categories.map(cat => (
              <li key={cat}>
                <button
                  onClick={() => setSearchParams(cat === 'All' ? {} : { category: cat })}
                  className={`text-sm ${activeCategory === cat ? 'font-bold underline' : 'text-gray-500 hover:text-black'}`}
                >
                  {cat}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Grid */}
        <div className="flex-grow">
          <div className="mb-6">
            <h1 className="text-2xl font-bold uppercase">{activeCategory}</h1>
            <p className="text-gray-500 text-sm">{filtered.length} products found</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filtered.map(product => (
              <Link key={product.id} to={`/product/${product.id}`} className="group block">
                <div className="relative aspect-[3/4] overflow-hidden bg-gray-100 mb-4">
                  <img 
                    src={product.images[0]} 
                    alt={product.name}
                    className="object-cover w-full h-full transform group-hover:scale-105 transition duration-500"
                  />
                  {product.stock === 0 && (
                     <div className="absolute inset-0 bg-white/50 flex items-center justify-center">
                        <span className="bg-black text-white px-2 py-1 text-xs font-bold">SOLD OUT</span>
                     </div>
                  )}
                </div>
                <h3 className="text-sm font-medium text-gray-900 group-hover:text-gray-600">{product.name}</h3>
                <div className="flex items-center gap-2 mt-1">
                  <span className="font-bold text-sm">₹{product.price}</span>
                  {product.oldPrice && (
                    <span className="text-xs text-gray-400 line-through">₹{product.oldPrice}</span>
                  )}
                </div>
              </Link>
            ))}
          </div>
          
          {filtered.length === 0 && (
            <div className="text-center py-20 bg-gray-50">
              <p className="text-gray-500">No products found in this category.</p>
              <button onClick={() => setSearchParams({})} className="mt-4 text-brand-black underline font-medium">Clear Filters</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Shop;
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Product } from '../types';
import { getProducts } from '../services/db';

const Home: React.FC = () => {
  const [featured, setFeatured] = useState<Product[]>([]);

  useEffect(() => {
    getProducts().then(products => {
      setFeatured(products.slice(0, 4));
    });
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative h-[600px] bg-gray-100 flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
           {/* Abstract minimalist background */}
           <div className="absolute inset-0 bg-gradient-to-r from-gray-200 to-gray-50"></div>
           <div className="absolute right-0 top-0 h-full w-1/2 bg-gray-300 transform skew-x-12 opacity-20"></div>
        </div>
        
        <div className="container mx-auto px-4 relative z-10 text-center">
          <h1 className="text-5xl md:text-7xl font-bold tracking-tighter mb-6 text-brand-black">
            MONOCHROME<br/>MASTERY
          </h1>
          <p className="text-lg md:text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Elevate your daily wear with our premium collection of minimal essentials.
          </p>
          <Link to="/shop" className="inline-block bg-brand-black text-white px-10 py-4 font-bold tracking-widest hover:bg-gray-800 transition shadow-lg">
            SHOP NOW
          </Link>
        </div>
      </section>

      {/* Featured Grid */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-end mb-12">
            <h2 className="text-3xl font-bold tracking-tight">Trending Now</h2>
            <Link to="/shop" className="text-sm font-semibold border-b border-black pb-1">View All</Link>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {featured.map(product => (
              <Link key={product.id} to={`/product/${product.id}`} className="group block">
                <div className="relative aspect-[3/4] overflow-hidden bg-gray-100 mb-4">
                  <img 
                    src={product.images[0]} 
                    alt={product.name}
                    className="object-cover w-full h-full transform group-hover:scale-105 transition duration-500"
                  />
                  {product.oldPrice && (
                    <span className="absolute top-2 left-2 bg-red-500 text-white text-[10px] font-bold px-2 py-1">
                      SALE
                    </span>
                  )}
                </div>
                <h3 className="text-sm font-medium text-gray-900 group-hover:text-gray-600 transition">{product.name}</h3>
                <div className="flex items-center gap-2 mt-1">
                  <span className="font-bold text-sm">₹{product.price}</span>
                  {product.oldPrice && (
                    <span className="text-xs text-gray-400 line-through">₹{product.oldPrice}</span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Banner */}
      <section className="py-20 bg-brand-black text-white">
        <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
           {['T-Shirts', 'Shirts', 'Pants'].map(cat => (
             <Link key={cat} to={`/shop?category=${cat}`} className="relative h-64 border border-gray-700 flex items-center justify-center hover:bg-white hover:text-black transition duration-300 group">
                <h3 className="text-2xl font-bold uppercase tracking-widest">{cat}</h3>
                <span className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">Explore &rarr;</span>
             </Link>
           ))}
        </div>
      </section>
    </div>
  );
};

export default Home;
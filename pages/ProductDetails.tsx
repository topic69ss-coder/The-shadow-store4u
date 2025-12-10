import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Product } from '../types';
import { getProductById } from '../services/db';
import { useStore } from '../contexts/StoreContext';

const ProductDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart } = useStore();
  
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState<string>('');

  useEffect(() => {
    if (id) {
      getProductById(id).then(p => {
        setProduct(p || null);
        setLoading(false);
      });
    }
  }, [id]);

  if (loading) return <div className="h-screen flex items-center justify-center">Loading...</div>;
  if (!product) return <div className="h-screen flex items-center justify-center">Product not found</div>;

  const handleAddToCart = () => {
    if (!selectedSize) {
      alert('Please select a size');
      return;
    }
    addToCart(product, selectedSize, 1);
    // Optional feedback
    alert('Added to cart!');
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <button onClick={() => navigate(-1)} className="mb-8 text-sm text-gray-500 hover:text-black">&larr; Back to Shop</button>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* Images */}
        <div className="space-y-4">
          <div className="aspect-[3/4] bg-gray-100 overflow-hidden">
            <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
          </div>
        </div>

        {/* Details */}
        <div>
          <h1 className="text-3xl font-bold mb-2">{product.name}</h1>
          <div className="flex items-center gap-4 mb-6">
            <span className="text-2xl font-bold">₹{product.price}</span>
            {product.oldPrice && (
              <span className="text-lg text-gray-400 line-through">₹{product.oldPrice}</span>
            )}
          </div>

          <p className="text-gray-600 leading-relaxed mb-8">
            {product.description}
          </p>

          {/* Size Selector */}
          <div className="mb-8">
            <div className="flex justify-between mb-2">
              <span className="font-semibold text-sm">Select Size</span>
              <span className="text-xs text-gray-500 underline cursor-pointer">Size Guide</span>
            </div>
            <div className="flex gap-3">
              {product.sizes.map(size => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={`w-12 h-12 flex items-center justify-center border text-sm font-medium transition
                    ${selectedSize === size 
                      ? 'bg-black text-white border-black' 
                      : 'bg-white text-gray-900 border-gray-300 hover:border-black'}`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-4">
            <button
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className={`flex-1 py-4 font-bold tracking-widest text-sm transition
                ${product.stock > 0 
                  ? 'bg-brand-black text-white hover:bg-gray-800' 
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
            >
              {product.stock > 0 ? 'ADD TO CART' : 'OUT OF STOCK'}
            </button>
          </div>
          
          <div className="mt-8 border-t pt-8 text-sm text-gray-500 space-y-2">
            <p>Category: <span className="text-black">{product.category}</span></p>
            <p>SKU: {product.id}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
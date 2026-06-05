'use client'
import Navbar from './components/navbar'
import HeroSection from './components/heroSection'
import Categories from './components/Categories'
import Product from './components/product'
import Footer from './components/footer'



export default function Home() {
  return (
    <div>
      {/* nav */}
      <Navbar />
      {/* hero */}
      <HeroSection />
      {/* category */}
      <Categories />
      {/* product */}
      <Product />
      {/* footer */}
      <Footer />
    </div>

  );
}

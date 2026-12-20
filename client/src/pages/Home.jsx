
import Navbar from "../components/Navbar";

import Hero from "../components/home/Hero";
import Categories from "../components/home/Categories";
import TrendingProducts from "../components/home/TrendingProducts";
import EditorialBanner from "../components/home/EditorialBanner";
import NewArrivals from "../components/home/NewArrivals";
import Newsletter from "../components/home/Newsletter";
import Footer from "../components/Footer";

import "../styles/home.css";

const Home = () => {
  return (
    <>
      <Navbar />

      <main id="top">
        <Hero />
        <Categories />
        <TrendingProducts />
        <EditorialBanner />
        <NewArrivals />
        <Newsletter />
      </main>

      <Footer />
    </>
  );
};

export default Home;

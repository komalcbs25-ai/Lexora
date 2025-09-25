
import SliderScreen from "../../Component/Slider/SliderScreen.jsx";
import Offer from "../Slider/Offer.jsx";
import CardSlider from "../../Component/Slider/CardSlider.jsx";
import HoverCard from "../../Component/Slider/HoverCard.jsx";
import FeaturedCategories from "../Categories/featuredCategories.jsx";
import  PopularBrands  from "../Brands/PopularBrands.jsx";
// import FeaturedProducts from "../Product/FeaturedProduct.jsx";
import ProductReviews from "../Reviews/ProductReview.jsx";
import FollowUsSection from "../Slider/FollowUs.jsx";


export default function Main() {

  

  return (
    <div className="flex flex-col">
     

      {/* Hero Slider Section */}
      <section >
        <SliderScreen />
      </section>

      {/* Hero Slider Section */}
      <section>
        <Offer />
      </section>




      {/* Hero Slider Section */}
      <section>
        <CardSlider />
      </section>


      {/* Categories Section */}
      <section>
        <FeaturedCategories />
      </section>

      {/* Categories Section */}
      <section>
        <HoverCard />
      </section>

      {/* Categories Section */}
      <section>
        <PopularBrands />
      </section>

       <section>
        <FollowUsSection />
      </section>





      {/* Categories Section */}
      {/* <section>
        <FeaturedProducts />
      </section> */}

       {/* Categories Section */}
      <section>
        <ProductReviews />
      </section>






</div>










     );
     }
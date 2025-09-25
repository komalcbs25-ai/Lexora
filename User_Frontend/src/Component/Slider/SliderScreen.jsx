import { useState, useEffect } from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

// Replace with your actual jewellery & footwear images
import JewelleryImg from "../../assets/jewelry.jpg";
import FootwearImg from "../../assets/footwear.jpg";
import FashionImg from "../../assets/fashion.jpg";

const sliderData = [
  {
    id: 1,
    image: JewelleryImg,
    title: "Exclusive Jewellery",
    description:
      "Discover timeless jewellery crafted with elegance. Perfect for every occasion.",
    buttonText: "Shop Jewellery",
    buttonLink: "/jewellery",
  },
  {
    id: 2,
    image: FootwearImg,
    title: "Trendy Footwear",
    description:
      "Step into style with our latest footwear collection. Comfort meets fashion.",
    buttonText: "Shop Footwear",
    buttonLink: "/footwear",
  },
  {
    id: 3,
    image: FashionImg,
    title: "Complete the Look",
    description:
      "Pair jewellery & footwear to create your perfect fashion statement.",
    buttonText: "Explore More",
    buttonLink: "/collection",
  },
];

export default function SliderScreen() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);

  const minSwipeDistance = 50;

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) =>
        prev === sliderData.length - 1 ? 0 : prev + 1
      );
    }, 4000);

    return () => clearInterval(timer);
  }, []);

  const nextSlide = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCurrentSlide((prev) =>
      prev === sliderData.length - 1 ? 0 : prev + 1
    );
    setTimeout(() => setIsAnimating(false), 500);
  };

  const prevSlide = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCurrentSlide((prev) =>
      prev === 0 ? sliderData.length - 1 : prev - 1
    );
    setTimeout(() => setIsAnimating(false), 500);
  };

  const onTouchStart = (e) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;

    const distance = touchStart - touchEnd;
    if (distance > minSwipeDistance) nextSlide();
    if (distance < -minSwipeDistance) prevSlide();
  };

  return (
    <div className="relative w-full h-[300px] sm:h-[400px] md:h-[500px] overflow-hidden m-0 p-0">
      {/* Slides */}
      <div
        className="w-full h-full flex transition-transform duration-500 ease-in-out"
        style={{ transform: `translateX(-${currentSlide * 100}%)` }}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        {sliderData.map((slide) => (
          <div key={slide.id} className="w-full h-full flex-shrink-0 relative">
            <img
              src={slide.image}
              alt={slide.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0  bg-opacity-40 flex items-center justify-center">
              <div className="text-center text-white px-4 max-w-[90%] md:max-w-2xl">
                <h2 className="text-2xl sm:text-3xl md:text-5xl font-bold mb-3 sm:mb-5">
                  {slide.title}
                </h2>
                <p className="text-sm sm:text-base mb-4 sm:mb-6 hidden sm:block">
                  {slide.description}
                </p>
                <a
                  href={slide.buttonLink}
                  className="inline-block bg-orange-500 text-white px-4 sm:px-8 py-2 sm:py-3 text-sm sm:text-base rounded-full hover:bg-orange-600 transition-colors duration-300"
                >
                  {slide.buttonText}
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Navigation */}
      <button
        onClick={prevSlide}
        className="hidden sm:block absolute left-4 top-1/2 -translate-y-1/2 bg-green bg-opacity-50 text-white p-2 sm:p-3 rounded-full hover:bg-opacity-75 transition-all duration-300"
        disabled={isAnimating}
      >
        <FaChevronLeft size={18} />
      </button>
      <button
        onClick={nextSlide}
        className="hidden sm:block absolute right-4 top-1/2 -translate-y-1/2 bg-green bg-opacity-50 text-white p-2 sm:p-3 rounded-full hover:bg-opacity-75 transition-all duration-300"
        disabled={isAnimating}
      >
        <FaChevronRight size={18} />
      </button>

      {/* Dots */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2">
        {sliderData.map((_, index) => (
          <button
            key={index}
            onClick={() => !isAnimating && setCurrentSlide(index)}
            className={`w-2 sm:w-3 h-2 sm:h-3 rounded-full transition-all duration-300 ${
              currentSlide === index
                ? "bg-orange-500 w-4 sm:w-6"
                : "bg-white"
            }`}
            disabled={isAnimating}
          />
        ))}
      </div>
    </div>
  );
}

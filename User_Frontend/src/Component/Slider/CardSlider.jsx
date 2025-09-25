import { ShoppingBag, Star, Gift, Wallet, Users } from "lucide-react";

export default function InfoCards() {
  const cards = [
    { icon: <ShoppingBag className="w-12 h-17 text-sky-600" />, title: "Shop", subtitle: "Latest Fashion" },
    { icon: <Star className="w-12 h-17 text-sky-600" />, title: "Quality", subtitle: "Premium Products" },
    { icon: <Gift className="w-12 h-17 text-sky-600" />, title: "Offers", subtitle: "Exciting Rewards" },
    { icon: <Wallet className="w-12 h-17 text-sky-600" />, title: "Wallet", subtitle: "Easy Refunds" },
    { icon: <Users className="w-12 h-17 text-sky-600" />, title: "Community", subtitle: "Happy Customers" },
  ];

  return (
    <div className="max-w-5xl max-h-8xl mx-auto  py-10">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {cards.map((card, index) => (
          <div
            key={index}
            className="flex flex-col items-center justify-center p-4  shadow-sm bg-white hover:shadow-md transition"
          >
            {card.icon}
            <h3 className="mt-2 text-lg font-semibold">{card.title}</h3>
            <p className="text-sm text-slate-500">{card.subtitle}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// Shop details used across the site. Edit them here once.
export const STORE = {
  name: "Forever",
  phone: "+91 98765 43210",
  email: "support@yourstore.com",
  hours: "Mon to Sat, 9:00 AM to 8:00 PM",
  address: ["54709 Willms Station", "Suite 350, Washington, USA"],
};

export const CATEGORIES = ["Women", "Men", "Kids"];
export const TYPES = ["Topwear", "Bottomwear", "Winterwear"];
export const TYPE_LABELS = {
  Topwear: "Tops",
  Bottomwear: "Bottoms",
  Winterwear: "Winter layers",
};

export const DELIVERY_FEE = 50;
export const MAX_QUANTITY = 10;

const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
});
export const formatPrice = (amount) => rupees.format(amount);

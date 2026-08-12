const storageOptions = ["64GB", "128GB", "256GB", "512GB", "1TB", "2TB"];
const memoryOptions = ["4GB / 64GB", "6GB / 128GB", "8GB / 256GB", "16GB / 512GB", "16GB / 1TB", "32GB / 1TB"];
const powerOptions = ["15W", "25W", "45W", "65W", "100W", "10000mAh", "20000mAh"];
const connectivityOptions = ["Wired", "Wireless", "Bluetooth", "WiFi", "USB", "Type-C"];
const displayOptions = ["13 inch", "14 inch", "15.6 inch", "17 inch", "Universal"];
const standardOptions = ["Standard", "Mini", "Pro", "Universal"];

const hasAny = (value, keywords) => keywords.some((keyword) => value.includes(keyword));

export const productSizeOptions = ({ category = "", subcategory = "", name = "" } = {}) => {
  const value = `${category} ${subcategory} ${name}`.toLowerCase();

  if (hasAny(value, ["laptop", "ssd", "storage", "tablet", "smartphone", "mobile", "memory"])) {
    return memoryOptions;
  }

  if (hasAny(value, ["charger", "adapter", "power", "dock", "battery"])) {
    return powerOptions;
  }

  if (hasAny(value, ["audio", "earbud", "headphone", "speaker", "soundbar", "microphone", "mouse", "keyboard", "watch", "camera", "router", "stream"])) {
    return connectivityOptions;
  }

  if (hasAny(value, ["case", "sleeve", "screen", "display"])) {
    return displayOptions;
  }

  if (category === "Mobiles") return storageOptions;
  if (category === "Laptops") return memoryOptions;
  if (category === "Accessories") return standardOptions;
  return standardOptions;
};

export const defaultProductSizes = (context) => productSizeOptions(context).slice(0, 1);

export const mergeSizeOptions = (options, selectedSizes = []) => [
  ...new Set([...options, ...selectedSizes].filter(Boolean)),
];


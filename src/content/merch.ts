type ProductPhoto = {
  alt: string;
  width: number;
  height: number;
  src: string;
  small?: { src: string; width: number };
};

type Price = { amount: number; currency: string };
type SizeLinks = Readonly<Record<string, string>>;
type PaymentLinks = { item: string } | { sizes: SizeLinks };

type MerchProduct = {
  id: string;
  name: string;
  description: string;
  photo: ProductPhoto;
  price?: Price;
  availableSizes: readonly string[];
  sizeGuide: string;
  estimatedShipping?: string;
  testCheckout?: { price: Price; sizes: SizeLinks };
};

type ApprovedProduct = MerchProduct & {
  checkout?: PaymentLinks;
};

export const exampleMerch: readonly MerchProduct[] = [
  {
    id: 'heavyweight-black-tee',
    name: 'Heavyweight Black Tee',
    description: 'A black crew neck with a boxy cut and a substantial cotton feel.',
    photo: {
      alt: 'Black crew-neck T-shirt laid flat against a charcoal background',
      width: 960,
      height: 960,
      src: 'media/merch/heavyweight-black-tee-960.webp',
      small: { src: 'media/merch/heavyweight-black-tee-480.webp', width: 480 },
    },
    availableSizes: ['S', 'M', 'L', 'XL'],
    sizeGuide: 'Lay a tee you like flat and measure across the chest from armpit to armpit, then from the shoulder to the hem.',
    testCheckout: {
      price: { amount: 38, currency: 'USD' },
      sizes: { M: 'https://buy.stripe.com/test_bJe3cog9Q7QKbHQ1DadEs00' },
    },
  },
  {
    id: 'washed-charcoal-hoodie',
    name: 'Washed Charcoal Hoodie',
    description: 'A pullover with a washed finish, relaxed shoulders, and a front pouch pocket.',
    photo: {
      alt: 'Washed charcoal pullover hoodie with a pouch pocket, laid flat',
      width: 960,
      height: 960,
      src: 'media/merch/washed-charcoal-hoodie-960.webp',
      small: { src: 'media/merch/washed-charcoal-hoodie-480.webp', width: 480 },
    },
    availableSizes: ['S', 'M', 'L', 'XL'],
    sizeGuide: 'Measure a hoodie you like across the chest and from the shoulder to the hem. Compare it over the layers you usually wear.',
  },
];

export const approvedMerch: readonly ApprovedProduct[] = [];

export const exampleMerchPhotos = exampleMerch.flatMap(({ photo }) => photo.small ? [photo.src, photo.small.src] : [photo.src]);

function stripePaymentLink(link: string | undefined, mode: 'test' | 'live') {
  if (!link || !URL.canParse(link)) return undefined;
  const url = new URL(link);
  if (url.origin !== 'https://buy.stripe.com' || url.username || url.password || !/^\/[\w-]+\/?$/.test(url.pathname)) {
    return undefined;
  }
  if (/^\/test_/i.test(url.pathname) !== (mode === 'test')) return undefined;
  return url.href;
}

export function merchPurchase(product: ApprovedProduct, mode: 'test' | 'live') {
  const price = mode === 'test' ? product.testCheckout?.price : product.price;
  const checkout = mode === 'test' ? product.testCheckout : product.checkout;
  if (!price || !checkout || !Number.isFinite(price.amount) || price.amount <= 0 || !Intl.supportedValuesOf('currency').includes(price.currency)) return undefined;

  const formattedPrice = new Intl.NumberFormat('en-US', {
    style: 'currency', currency: price.currency, trailingZeroDisplay: 'stripIfInteger',
  }).format(price.amount);
  const priceText = `${formattedPrice} ${price.currency}`;

  if ('item' in checkout) {
    const url = stripePaymentLink(checkout.item, mode);
    return url ? { price: priceText, item: url } : undefined;
  }
  const sizes = product.availableSizes.map(size => ({ size, url: stripePaymentLink(checkout.sizes[size], mode) }));
  const first = sizes.find(option => option.url);
  return first?.url ? { price: priceText, sizes, first: { size: first.size, url: first.url } } : undefined;
}

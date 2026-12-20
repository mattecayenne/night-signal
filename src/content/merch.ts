type ProductPhoto = {
  alt: string;
  width: number;
  height: number;
  src: string;
  small?: { src: string; width: number };
};

type MerchProduct = {
  id: string;
  name: string;
  description: string;
  photo: ProductPhoto;
  price?: { amount: number; currency: string };
  availableSizes: readonly string[];
  sizeGuide: string;
  estimatedShipping?: string;
};

type ApprovedProduct = MerchProduct & {
  checkout?: { item: string } | { sizes: Readonly<Record<string, string>> };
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

function stripePaymentLink(link: string | undefined) {
  if (!link || !URL.canParse(link)) return undefined;
  const url = new URL(link);
  if (url.origin !== 'https://buy.stripe.com' || url.username || url.password || !/^\/[\w-]+\/?$/.test(url.pathname)) {
    return undefined;
  }
  return url.href;
}

export function merchBuyLinks(product: ApprovedProduct) {
  const { checkout } = product;
  if (!checkout) return [];
  if ('item' in checkout) {
    const url = stripePaymentLink(checkout.item);
    return url ? [{ label: 'Buy', name: `Buy ${product.name}`, url }] : [];
  }
  return product.availableSizes.flatMap(size => {
    const url = stripePaymentLink(checkout.sizes[size]);
    return url ? [{ label: `Buy ${size}`, name: `Buy ${product.name}, size ${size}`, url }] : [];
  });
}

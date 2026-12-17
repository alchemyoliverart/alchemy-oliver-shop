const Stripe = require('stripe');
const shop = require('../src/shop.json');

const SITE = 'https://www.alchemyoliver.com';

// Builds Stripe line items from the shop's own prices and stock. Nothing the
// browser sends is trusted except which print, size, border and how many.
function buildLineItems(items) {
  if (!Array.isArray(items) || items.length === 0 || items.length > 20) {
    throw new Error('your cart is empty');
  }
  return items.map((item) => {
    const print = shop.prints[String(item && item.id)];
    if (!print) throw new Error('one of the prints in your cart is no longer available');

    const { size, border } = item;
    const price = shop.prices[size];
    if (!price) throw new Error('please choose a print size');
    if (!shop.borders.includes(border)) throw new Error('please choose a border');

    const quantity = Number(item.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > shop.maxQuantity) {
      throw new Error('please check the quantity in your cart');
    }

    const remaining = print.remaining ? print.remaining[size] : shop.editionSize;
    if (print.soldOut || remaining <= 0) throw new Error(`${print.title} (${size}) is sold out`);
    if (quantity > remaining) throw new Error(`only ${remaining} left of ${print.title} (${size})`);

    // Image is only used for display on the Stripe page; keep it on this site.
    const image = typeof item.image === 'string' && /^\/[\w\-./% ]+$/.test(item.image)
      ? SITE + encodeURI(item.image)
      : null;

    return {
      price_data: {
        currency: 'aud',
        product_data: {
          name: `${print.title} — ${size} — ${border}`,
          description: 'Limited edition fine art print, hand-signed with certificate of authenticity.',
          ...(image ? { images: [image] } : {}),
          metadata: { print_id: String(item.id), size, border },
        },
        unit_amount: price * 100,
      },
      quantity,
      adjustable_quantity: { enabled: true, minimum: 1, maximum: Math.min(shop.maxQuantity, remaining) },
    };
  });
}

// Only the shipping options for the region the customer picked, and only
// addresses in that region, so the rate always matches where it's going.
function shippingFor(region) {
  const zone = shop.shipping[region];
  if (!zone) throw new Error('please choose where the order is shipping to');
  return {
    shipping_address_collection: { allowed_countries: zone.countries },
    shipping_options: zone.options.map((o) => ({
      shipping_rate_data: {
        type: 'fixed_amount',
        fixed_amount: { amount: o.amount * 100, currency: 'aud' },
        display_name: o.name,
        delivery_estimate: {
          // Printing time (2–3 weeks) plus time in the post.
          minimum: { unit: 'business_day', value: shop.dispatchDays[0] + o.days[0] },
          maximum: { unit: 'business_day', value: shop.dispatchDays[1] + o.days[1] },
        },
      },
    })),
  };
}

const handler = async function (req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { items, region } = req.body || {};
  let lineItems;
  let shipping;
  try {
    lineItems = buildLineItems(items);
    shipping = shippingFor(region);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }

  const origin = req.headers.origin || SITE;
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

  try {
    const session = await stripe.checkout.sessions.create({
      line_items: lineItems,
      mode: 'payment',
      allow_promotion_codes: true,
      ...shipping,
      metadata: { shipping_region: region },
      success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}`,
    });
    return res.status(200).json({ url: session.url });
  } catch (err) {
    console.error('Stripe checkout error:', err.message);
    return res.status(500).json({ error: 'could not start checkout, please try again' });
  }
};

handler.buildLineItems = buildLineItems;
handler.shippingFor = shippingFor;
module.exports = handler;

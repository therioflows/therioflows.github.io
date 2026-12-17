/*
 * One entry per collection or product. Keep ids stable for share links and analytics.
 * alert: release notices. inquiry: training quotes. hidden: omit from the page.
 * live: set storeUrl below and url on the item (same HTTPS storefront).
 * Add image + alt and optionally back + backAlt to replace a print with real photos.
 * The external store handles options, prices, inventory, shipping and checkout.
 */
window.flowLab = {
  storeUrl: '',
  items: [
    {
      id: 'flow-toys',
      status: 'alert',
      name: 'Flow Toys',
      description: 'Practice poi, flow stars and other playful ways to find your rhythm.',
      print: 'orbit'
    },
    {
      id: 'led',
      status: 'alert',
      name: 'LED Props',
      description: 'Light-up poi and illuminated props that draw patterns in the dark.',
      print: 'spectrum'
    },
    {
      id: 'fire',
      status: 'alert',
      name: 'Fire Props',
      description: 'Fire fans, poi and performance pieces for the after-dark crowd.',
      print: 'ember'
    },
    {
      id: 'training',
      status: 'inquiry',
      name: 'Training Weapons',
      description: 'Flow staffs and practice spears, made to order in pine or oak.',
      print: 'axis'
    },
    {
      id: 'gloving',
      status: 'alert',
      name: 'Gloving Tech',
      description: 'Diffusers and fingertip lights that turn small gestures into trails of color.',
      print: 'digits'
    },
    {
      id: 'accessories',
      status: 'alert',
      name: 'Accessories',
      description: 'Staff ends, dragon staff hubs and other small pieces from the workshop.',
      print: 'links'
    },
    {
      id: 'apparel',
      status: 'alert',
      name: 'Apparel',
      description: 'Everyday tees with subtle Rio graphics, on the floor and off.',
      print: 'weft'
    },
    {
      id: 'custom',
      status: 'alert',
      name: 'Custom Made',
      description: 'One-off pieces designed around your ideas. Hear when commissions open.',
      print: 'fan'
    }
  ]
};

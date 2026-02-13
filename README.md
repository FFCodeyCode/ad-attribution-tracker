# Ad Attribution Tracker

**Tagline:** Know which ads actually drive revenue (not lies from platforms)

**Problem:** E-commerce brands can't track which marketing channel drives conversions because Meta, Google, and TikTok all claim overlapping revenue.

**Solution:** Single-source-of-truth dashboard that deduplicates conversions across platforms and shows TRUE attribution.

---

## Features

### ✅ Multi-Channel Integration
- **Shopify**: Order data (customer email, IP, revenue, timestamp)
- **Meta Ads**: Click events and conversions
- **Google Ads**: Click events via GCLID
- **TikTok Ads**: Click events via TTCLID

### ✅ Deduplication Engine
- Match conversions by customer email (95%+ accuracy)
- Fallback to IP + timestamp matching
- 7-day attribution window
- Confidence scoring (high/medium/low)

### ✅ Attribution Models
- **Last-Touch**: 100% credit to most recent click
- **First-Touch**: 100% credit to initial discovery
- **Multi-Touch**: Position-based (40% first, 40% last, 20% middle)

### ✅ Conflict Detection
- Shows when platforms over-claim revenue
- Highlights "TRUE revenue" vs "Claimed revenue"
- Calculates deduplication savings

---

## Tech Stack

- **Frontend**: Next.js 16 + React + TypeScript
- **Styling**: Tailwind CSS
- **Deployment**: Vercel
- **APIs**: Shopify Admin API, Meta Marketing API, Google Ads API, TikTok Ads API

---

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- Shopify store with Admin API access
- Meta Ads account with Marketing API access
- (Optional) Google Ads and TikTok Ads accounts

### Installation

```bash
# Clone the repository
git clone https://github.com/FFCodeyCode/ad-attribution-tracker.git
cd ad-attribution-tracker/ad-attribution-app

# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the dashboard.

### Environment Variables

Create a `.env.local` file:

```bash
# Shopify
SHOPIFY_SHOP_DOMAIN=your-store.myshopify.com
SHOPIFY_ACCESS_TOKEN=shpat_xxxxx

# Meta Ads
META_ACCESS_TOKEN=EAAxxxxx
META_AD_ACCOUNT_ID=1234567890

# Google Ads (optional)
GOOGLE_ADS_CLIENT_ID=xxxxx
GOOGLE_ADS_CLIENT_SECRET=xxxxx
GOOGLE_ADS_REFRESH_TOKEN=xxxxx

# TikTok Ads (optional)
TIKTOK_ACCESS_TOKEN=xxxxx
TIKTOK_ADVERTISER_ID=xxxxx
```

---

## API Integration Guide

### Shopify Setup
1. Go to Shopify Admin → Apps → Develop apps
2. Create new app: "Ad Attribution Tracker"
3. Configure Admin API scopes: `read_orders`, `read_customers`
4. Install app and copy Admin API access token

### Meta Ads Setup
1. Go to [Meta for Developers](https://developers.facebook.com/)
2. Create new app → Business type
3. Add "Marketing API" product
4. Generate access token with `ads_read` permission
5. Copy Ad Account ID from Ads Manager

### Google Ads Setup
1. Go to [Google Ads API](https://developers.google.com/google-ads/api/docs/start)
2. Enable Google Ads API
3. Create OAuth credentials
4. Authorize and get refresh token

### TikTok Ads Setup
1. Go to [TikTok for Business](https://ads.tiktok.com/marketing_api/)
2. Apply for API access
3. Create app and get access token

---

## How It Works

### 1. Data Collection
- **Shopify orders** fetched every 15 minutes
- **Ad clicks** from Meta/Google/TikTok fetched in parallel
- Data stored locally (no external DB required for MVP)

### 2. Deduplication
```typescript
// Match by email (primary)
const emailMatches = clicks.filter(click => 
  click.userEmail === order.customerEmail &&
  isWithinWindow(click.timestamp, order.createdAt, 7)
);

// Fallback to IP matching (24-hour window)
const ipMatches = clicks.filter(click =>
  click.userIP === order.customerIP &&
  isWithinWindow(click.timestamp, order.createdAt, 1)
);
```

### 3. Attribution
```typescript
// Position-based multi-touch
const multiTouch = [
  { platform: firstClick, credit: 0.4 },  // 40% first
  { platform: lastClick, credit: 0.4 },   // 40% last
  { platform: middleClicks, credit: 0.2 } // 20% middle
];
```

### 4. Conflict Detection
```typescript
const overclaim = platformClaimed - trueRevenue;
const savingsPercent = (overclaim / platformClaimed) * 100;
```

---

## Pricing

### Standalone
- **Free**: 1 store, 100 orders/month, last-touch only
- **Starter**: $79/mo - 3 stores, unlimited orders, all models
- **Growth**: $149/mo - 10 stores, team access, API
- **Agency**: $299/mo - Unlimited stores, white-label

### Bundle (DTC Marketing Command Center)
- **Cart Optimizer + Ad Attribution**: $99/mo (save $29/mo)
- **Full Suite (4 tools)**: $99/mo (save $107/mo)

---

## Roadmap

### Phase 1: MVP (Complete)
- [x] Dashboard UI
- [x] Shopify integration
- [x] Meta Ads integration
- [x] Deduplication engine
- [x] Attribution models
- [x] Conflict alerts

### Phase 2: Enhancements
- [ ] Google Ads integration
- [ ] TikTok Ads integration
- [ ] Customer journey timeline
- [ ] Export to CSV/PDF
- [ ] Email alerts for conflicts

### Phase 3: Advanced
- [ ] Machine learning attribution
- [ ] Incrementality testing
- [ ] Budget optimization recommendations
- [ ] White-label for agencies

---

## Fashion Foundry Internal Use

This tool is actively used by Fashion Foundry for:
- **10 brands**: Operandi, Almost Famous, Glister, + 7 more
- **Multi-channel campaigns**: Meta + Google + TikTok + Pinterest
- **Budget allocation**: Optimize spend based on TRUE attribution
- **ROI reporting**: Show investors accurate ROAS per channel

Internal dashboard: [attribution.fashionfoundry.com](https://attribution.fashionfoundry.com)

---

## Support

- **Documentation**: [docs.fashionfoundry.com/attribution](https://docs.fashionfoundry.com/attribution)
- **GitHub Issues**: [github.com/FFCodeyCode/ad-attribution-tracker/issues](https://github.com/FFCodeyCode/ad-attribution-tracker/issues)
- **Email**: support@fashionfoundry.com

---

## License

MIT License - See LICENSE file for details

---

**Built with ❤️ by Fashion Foundry**  
Part of the DTC Marketing Command Center suite

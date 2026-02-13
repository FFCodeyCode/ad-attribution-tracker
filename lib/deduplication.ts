/**
 * Deduplication Engine
 * Matches Shopify orders to ad clicks across multiple platforms
 * and removes overlapping attribution claims
 */

import type { ShopifyOrder } from './api-clients/shopify';
import type { MetaClick } from './api-clients/meta';

export interface AdClick {
  platform: 'meta' | 'google' | 'tiktok';
  clickId: string;
  campaignId: string;
  campaignName: string;
  timestamp: Date;
  userEmail?: string;
  userIP?: string;
}

export interface AttributionResult {
  order: ShopifyOrder;
  matchedClicks: AdClick[];
  attributionModel: {
    lastTouch: { platform: string; credit: number } | null;
    firstTouch: { platform: string; credit: number } | null;
    multiTouch: { platform: string; credit: number }[];
  };
  confidence: 'high' | 'medium' | 'low';
  source: string;
}

/**
 * Main deduplication function
 * Matches a Shopify order to ad clicks and applies attribution models
 */
export function deduplicateOrder(
  order: ShopifyOrder,
  allClicks: AdClick[]
): AttributionResult {
  // Step 1: Find all clicks within attribution window (7 days before order)
  const attributionWindowDays = 7;
  const windowStart = new Date(order.createdAt);
  windowStart.setDate(windowStart.getDate() - attributionWindowDays);

  const clicksInWindow = allClicks.filter((click) => {
    return (
      click.timestamp >= windowStart &&
      click.timestamp <= order.createdAt
    );
  });

  // Step 2: Match by customer email (highest confidence)
  const emailMatches = clicksInWindow.filter((click) => {
    return click.userEmail && click.userEmail === order.customerEmail;
  });

  if (emailMatches.length > 0) {
    return buildAttributionResult(order, emailMatches, 'high', 'email_match');
  }

  // Step 3: Fallback to IP + timestamp matching (lower confidence)
  // Only use IP matches within 24 hours (not full 7 days)
  const ipWindowStart = new Date(order.createdAt);
  ipWindowStart.setHours(ipWindowStart.getHours() - 24);

  const ipMatches = clicksInWindow.filter((click) => {
    return (
      click.userIP &&
      click.userIP === order.customerIP &&
      click.timestamp >= ipWindowStart
    );
  });

  if (ipMatches.length > 0) {
    return buildAttributionResult(order, ipMatches, 'medium', 'ip_match');
  }

  // Step 4: No attribution found (organic or direct traffic)
  return buildAttributionResult(order, [], 'high', 'organic');
}

/**
 * Build attribution result with multiple models
 */
function buildAttributionResult(
  order: ShopifyOrder,
  matchedClicks: AdClick[],
  confidence: 'high' | 'medium' | 'low',
  source: string
): AttributionResult {
  if (matchedClicks.length === 0) {
    return {
      order,
      matchedClicks: [],
      attributionModel: {
        lastTouch: null,
        firstTouch: null,
        multiTouch: [],
      },
      confidence,
      source,
    };
  }

  // Sort clicks by timestamp (earliest to latest)
  const sortedClicks = [...matchedClicks].sort(
    (a, b) => a.timestamp.getTime() - b.timestamp.getTime()
  );

  // Last-touch attribution (100% credit to most recent click)
  const lastClick = sortedClicks[sortedClicks.length - 1];

  // First-touch attribution (100% credit to earliest click)
  const firstClick = sortedClicks[0];

  // Multi-touch attribution (proportional credit based on position)
  // Using position-based model: 40% first, 40% last, 20% split among middle
  const multiTouch = calculateMultiTouchAttribution(sortedClicks);

  return {
    order,
    matchedClicks,
    attributionModel: {
      lastTouch: { platform: lastClick.platform, credit: 1.0 },
      firstTouch: { platform: firstClick.platform, credit: 1.0 },
      multiTouch,
    },
    confidence,
    source,
  };
}

/**
 * Calculate multi-touch attribution (position-based model)
 */
function calculateMultiTouchAttribution(
  clicks: AdClick[]
): { platform: string; credit: number }[] {
  if (clicks.length === 0) return [];
  if (clicks.length === 1) return [{ platform: clicks[0].platform, credit: 1.0 }];
  if (clicks.length === 2) {
    return [
      { platform: clicks[0].platform, credit: 0.5 },
      { platform: clicks[1].platform, credit: 0.5 },
    ];
  }

  // Position-based: 40% first, 40% last, 20% split among middle
  const firstCredit = 0.4;
  const lastCredit = 0.4;
  const middleCredit = 0.2;
  const middleClicks = clicks.length - 2;
  const middleCreditPerClick = middleCredit / middleClicks;

  const result: { platform: string; credit: number }[] = [];

  clicks.forEach((click, index) => {
    if (index === 0) {
      result.push({ platform: click.platform, credit: firstCredit });
    } else if (index === clicks.length - 1) {
      result.push({ platform: click.platform, credit: lastCredit });
    } else {
      result.push({ platform: click.platform, credit: middleCreditPerClick });
    }
  });

  return result;
}

/**
 * Aggregate attribution results by platform
 */
export function aggregateByPlatform(
  results: AttributionResult[],
  model: 'lastTouch' | 'firstTouch' | 'multiTouch'
): Record<string, { revenue: number; orders: number }> {
  const aggregated: Record<string, { revenue: number; orders: number }> = {};

  results.forEach((result) => {
    let attributions: { platform: string; credit: number }[] = [];

    if (model === 'lastTouch' && result.attributionModel.lastTouch) {
      attributions = [result.attributionModel.lastTouch];
    } else if (model === 'firstTouch' && result.attributionModel.firstTouch) {
      attributions = [result.attributionModel.firstTouch];
    } else if (model === 'multiTouch') {
      attributions = result.attributionModel.multiTouch;
    }

    attributions.forEach(({ platform, credit }) => {
      if (!aggregated[platform]) {
        aggregated[platform] = { revenue: 0, orders: 0 };
      }

      aggregated[platform].revenue += result.order.totalPrice * credit;
      aggregated[platform].orders += credit;
    });
  });

  return aggregated;
}

/**
 * Detect revenue overclaim conflicts
 * Compares platform-reported revenue to deduplicated revenue
 */
export interface ConflictReport {
  platform: string;
  claimedRevenue: number;
  trueRevenue: number;
  overclaimAmount: number;
  overclaimPercent: number;
}

export function detectConflicts(
  platformClaims: Record<string, number>,
  deduplicatedRevenue: Record<string, number>
): ConflictReport[] {
  const conflicts: ConflictReport[] = [];

  Object.keys(platformClaims).forEach((platform) => {
    const claimed = platformClaims[platform];
    const trueRev = deduplicatedRevenue[platform] || 0;
    const overclaim = claimed - trueRev;
    const overclaimPercent = claimed > 0 ? (overclaim / claimed) * 100 : 0;

    if (overclaim > 0) {
      conflicts.push({
        platform,
        claimedRevenue: claimed,
        trueRevenue: trueRev,
        overclaimAmount: overclaim,
        overclaimPercent,
      });
    }
  });

  return conflicts.sort((a, b) => b.overclaimAmount - a.overclaimAmount);
}

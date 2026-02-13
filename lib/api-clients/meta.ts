/**
 * Meta Marketing API Client
 * Fetches click and conversion data from Meta Ads
 */

export interface MetaClick {
  clickId: string;
  adId: string;
  campaignId: string;
  campaignName: string;
  timestamp: Date;
  userEmail?: string;
  userIP?: string;
}

export interface MetaConfig {
  accessToken: string;
  adAccountId: string;
}

export class MetaClient {
  private config: MetaConfig;
  private apiVersion = 'v21.0';
  private baseUrl = 'https://graph.facebook.com';

  constructor(config: MetaConfig) {
    this.config = config;
  }

  /**
   * Fetch click events within a date range
   */
  async fetchClicks(startDate: Date, endDate: Date): Promise<MetaClick[]> {
    const url = `${this.baseUrl}/${this.apiVersion}/act_${this.config.adAccountId}/insights`;

    const params = new URLSearchParams({
      access_token: this.config.accessToken,
      time_range: JSON.stringify({
        since: startDate.toISOString().split('T')[0],
        until: endDate.toISOString().split('T')[0],
      }),
      fields: 'ad_id,campaign_id,campaign_name,clicks,action_values',
      level: 'ad',
      limit: '500',
    });

    try {
      const response = await fetch(`${url}?${params}`);

      if (!response.ok) {
        throw new Error(`Meta API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();

      // Transform Meta data into click events
      const clicks: MetaClick[] = [];
      
      for (const insight of data.data || []) {
        // Meta doesn't directly expose click-level data in Insights API
        // This is a simplified version - would need to use offline_conversion_data_sets
        // for real click-to-conversion matching
        
        const clickCount = parseInt(insight.clicks || '0');
        
        for (let i = 0; i < clickCount; i++) {
          clicks.push({
            clickId: `${insight.ad_id}_${i}`,
            adId: insight.ad_id,
            campaignId: insight.campaign_id,
            campaignName: insight.campaign_name,
            timestamp: new Date(), // Would come from actual click event
          });
        }
      }

      return clicks;
    } catch (error) {
      console.error('Error fetching Meta clicks:', error);
      throw error;
    }
  }

  /**
   * Fetch conversions attributed to Meta
   */
  async fetchConversions(startDate: Date, endDate: Date): Promise<any[]> {
    const url = `${this.baseUrl}/${this.apiVersion}/act_${this.config.adAccountId}/insights`;

    const params = new URLSearchParams({
      access_token: this.config.accessToken,
      time_range: JSON.stringify({
        since: startDate.toISOString().split('T')[0],
        until: endDate.toISOString().split('T')[0],
      }),
      fields: 'ad_id,campaign_name,actions,action_values,cost_per_action_type',
      action_attribution_windows: '7d_click',
      level: 'ad',
      limit: '500',
    });

    try {
      const response = await fetch(`${url}?${params}`);

      if (!response.ok) {
        throw new Error(`Meta API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();

      return data.data || [];
    } catch (error) {
      console.error('Error fetching Meta conversions:', error);
      throw error;
    }
  }

  /**
   * Test API connection
   */
  async testConnection(): Promise<boolean> {
    const url = `${this.baseUrl}/${this.apiVersion}/act_${this.config.adAccountId}`;

    const params = new URLSearchParams({
      access_token: this.config.accessToken,
      fields: 'name',
    });

    try {
      const response = await fetch(`${url}?${params}`);
      return response.ok;
    } catch (error) {
      console.error('Meta connection test failed:', error);
      return false;
    }
  }
}

/**
 * Shopify Admin API Client
 * Fetches order data for attribution tracking
 */

export interface ShopifyOrder {
  id: string;
  orderNumber: number;
  customerEmail: string;
  customerIP: string;
  totalPrice: number;
  createdAt: Date;
  lineItems: {
    productId: string;
    productName: string;
    quantity: number;
    price: number;
  }[];
}

export interface ShopifyConfig {
  shopDomain: string;
  accessToken: string;
}

export class ShopifyClient {
  private config: ShopifyConfig;
  private apiVersion = '2025-01';

  constructor(config: ShopifyConfig) {
    this.config = config;
  }

  /**
   * Fetch orders within a date range
   */
  async fetchOrders(startDate: Date, endDate: Date): Promise<ShopifyOrder[]> {
    const url = `https://${this.config.shopDomain}/admin/api/${this.apiVersion}/orders.json`;
    
    const params = new URLSearchParams({
      created_at_min: startDate.toISOString(),
      created_at_max: endDate.toISOString(),
      status: 'any',
      limit: '250', // Max per request
    });

    try {
      const response = await fetch(`${url}?${params}`, {
        headers: {
          'X-Shopify-Access-Token': this.config.accessToken,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Shopify API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      
      return data.orders.map((order: any) => ({
        id: order.id.toString(),
        orderNumber: order.order_number,
        customerEmail: order.customer?.email || order.email || '',
        customerIP: order.browser_ip || '',
        totalPrice: parseFloat(order.total_price),
        createdAt: new Date(order.created_at),
        lineItems: order.line_items.map((item: any) => ({
          productId: item.product_id?.toString() || '',
          productName: item.name,
          quantity: item.quantity,
          price: parseFloat(item.price),
        })),
      }));
    } catch (error) {
      console.error('Error fetching Shopify orders:', error);
      throw error;
    }
  }

  /**
   * Fetch a single order by ID
   */
  async fetchOrder(orderId: string): Promise<ShopifyOrder | null> {
    const url = `https://${this.config.shopDomain}/admin/api/${this.apiVersion}/orders/${orderId}.json`;

    try {
      const response = await fetch(url, {
        headers: {
          'X-Shopify-Access-Token': this.config.accessToken,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        if (response.status === 404) return null;
        throw new Error(`Shopify API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      const order = data.order;

      return {
        id: order.id.toString(),
        orderNumber: order.order_number,
        customerEmail: order.customer?.email || order.email || '',
        customerIP: order.browser_ip || '',
        totalPrice: parseFloat(order.total_price),
        createdAt: new Date(order.created_at),
        lineItems: order.line_items.map((item: any) => ({
          productId: item.product_id?.toString() || '',
          productName: item.name,
          quantity: item.quantity,
          price: parseFloat(item.price),
        })),
      };
    } catch (error) {
      console.error(`Error fetching Shopify order ${orderId}:`, error);
      throw error;
    }
  }

  /**
   * Test API connection
   */
  async testConnection(): Promise<boolean> {
    const url = `https://${this.config.shopDomain}/admin/api/${this.apiVersion}/shop.json`;

    try {
      const response = await fetch(url, {
        headers: {
          'X-Shopify-Access-Token': this.config.accessToken,
          'Content-Type': 'application/json',
        },
      });

      return response.ok;
    } catch (error) {
      console.error('Shopify connection test failed:', error);
      return false;
    }
  }
}

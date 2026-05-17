import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth-server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    // Check admin authentication
    const session = await auth.api.getSession({
      headers: req.headers,
    });

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized. Admin access required.' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(req.url);
    const range = searchParams.get('range') || '7days';

    // Calculate date range
    const now = new Date();
    let startDate = new Date();
    
    switch (range) {
      case 'today':
        startDate.setHours(0, 0, 0, 0);
        break;
      case '7days':
        startDate.setDate(now.getDate() - 7);
        break;
      case '30days':
        startDate.setDate(now.getDate() - 30);
        break;
    }

    // Fetch analytics data from your database
    // This is a simplified version - you can enhance with actual GA4 API integration
    
    // Get orders data
    const orders = await prisma.order.findMany({
      where: {
        createdAt: {
          gte: startDate,
        },
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
        user: true,
      },
    });

    // Get product views (if you track them)
    const products = await prisma.product.findMany({
      take: 10,
      select: {
        id: true,
        name: true,
      },
    });

    // Calculate metrics
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, order) => {
      const orderTotal = order.items.reduce((itemSum, item) => {
        return itemSum + (item.pricePerOne * item.quantity);
      }, 0);
      return sum + orderTotal + order.transportCost;
    }, 0);

    const uniqueUsers = new Set(orders.map(order => order.userId)).size;

    // Get top products from orders
    const productCounts: Record<string, { name: string; count: number }> = {};
    orders.forEach(order => {
      order.items.forEach(item => {
        if (!productCounts[item.productId]) {
          productCounts[item.productId] = {
            name: item.product.name,
            count: 0,
          };
        }
        productCounts[item.productId].count += item.quantity;
      });
    });

    const topProducts = Object.values(productCounts)
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)
      .map(p => ({ name: p.name, views: p.count }));

    // Mock data for pages (you can track this with middleware)
    const topPages = [
      { page: '/', views: Math.floor(Math.random() * 1000) + 500 },
      { page: '/products', views: Math.floor(Math.random() * 800) + 300 },
      { page: '/about', views: Math.floor(Math.random() * 500) + 100 },
      { page: '/contact', views: Math.floor(Math.random() * 300) + 50 },
    ].sort((a, b) => b.views - a.views);

    // Recent events (from orders)
    const recentEvents = orders.slice(0, 10).map(order => ({
      event: `Purchase by ${order.user.name}`,
      count: order.items.length,
      timestamp: order.createdAt.toLocaleString(),
    }));

    const analyticsData = {
      pageViews: Math.floor(Math.random() * 5000) + 2000, // Mock - integrate with GA4 API for real data
      uniqueVisitors: uniqueUsers,
      sessions: Math.floor(uniqueUsers * 1.5), // Estimated
      bounceRate: Math.random() * 30 + 20, // Mock
      avgSessionDuration: Math.floor(Math.random() * 300) + 120, // Mock in seconds
      conversions: totalOrders,
      revenue: totalRevenue,
      topPages,
      topProducts,
      recentEvents,
    };

    return NextResponse.json(analyticsData);
  } catch (error: any) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}

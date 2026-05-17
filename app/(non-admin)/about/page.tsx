"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft, 
  Building2, 
  Target, 
  Clock, 
  Package, 
  Headphones, 
  CheckCircle,
  Zap,
  Handshake,
  Sparkles,
  Lightbulb,
  Star,
  MapPin,
  Mail,
  Phone,
  MessageSquare,
  ShoppingCart,
  Users
} from "lucide-react";
import Link from "next/link";

export default function AboutPage() {
  const stats = [
    { icon: Clock, value: "24-72hrs", label: "Delivery Timeframe", color: "text-blue-600" },
    { icon: Package, value: "1000+", label: "Products Available", color: "text-green-600" },
    { icon: Headphones, value: "24/7", label: "Customer Support", color: "text-purple-600" },
    { icon: CheckCircle, value: "100%", label: "Quality Assured", color: "text-orange-600" },
  ];

  const values = [
    {
      icon: Target,
      title: "Integrity",
      description: "We conduct business with honesty, transparency, and ethical practices. Your trust is our most valuable asset.",
      color: "bg-blue-50 border-blue-200 text-blue-600"
    },
    {
      icon: Zap,
      title: "Efficiency",
      description: "We deliver on our promise of rapid fulfillment with orders processed and delivered within 24 to 72 hours.",
      color: "bg-yellow-50 border-yellow-200 text-yellow-600"
    },
    {
      icon: Handshake,
      title: "Partnership",
      description: "We view every client as a partner. Your success is our success, and we're committed to supporting your growth.",
      color: "bg-green-50 border-green-200 text-green-600"
    },
    {
      icon: Sparkles,
      title: "Quality",
      description: "We source only the best products and maintain rigorous quality standards across our entire inventory.",
      color: "bg-purple-50 border-purple-200 text-purple-600"
    },
    {
      icon: Lightbulb,
      title: "Innovation",
      description: "We continuously improve our processes, technology, and services to better serve our clients' evolving needs.",
      color: "bg-orange-50 border-orange-200 text-orange-600"
    },
    {
      icon: Star,
      title: "Excellence",
      description: "We strive for excellence in everything we do, from product selection to customer service and delivery.",
      color: "bg-pink-50 border-pink-200 text-pink-600"
    }
  ];

  const whyChooseUs = [
    {
      title: "Lightning-Fast Delivery",
      description: "In the wholesale business, timing is everything. We guarantee delivery within 24 to 72 hours, ensuring your business never runs out of stock when you need it most.",
      icon: Zap
    },
    {
      title: "Competitive Wholesale Pricing",
      description: "Our extensive supplier networks and efficient operations allow us to offer highly competitive prices that help maximize your profit margins.",
      icon: Target
    },
    {
      title: "Extensive Product Selection",
      description: "From everyday essentials to specialty items, our diverse inventory is carefully curated to meet the varied needs of businesses across different sectors.",
      icon: Package
    },
    {
      title: "Seamless Communication",
      description: "Stay informed every step of the way. We keep you updated via email and SMS, providing order confirmations, dispatch notifications, and delivery updates.",
      icon: MessageSquare
    },
    {
      title: "Dedicated Customer Support",
      description: "Our knowledgeable team is always ready to assist with product inquiries, order management, and any concerns you may have. Contact us via phone, WhatsApp, or email.",
      icon: Headphones
    },
    {
      title: "Quality Assurance",
      description: "Every product in our inventory undergoes quality checks to ensure you receive only the best. We stand behind what we sell.",
      icon: CheckCircle
    }
  ];

  return (
    <div className="min-h-screen pt-32 pb-16" style={{ background: '#FAFAFA' }}>
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-6">
            <Building2 className="h-12 w-12 text-green-600 mr-3" />
            <h1 className="text-4xl md:text-5xl font-black">
              <span className="gradient-cta-text">About Venda Shop</span>
            </h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            Your Trusted Partner in Wholesale Excellence
          </p>
        </div>

        {/* Back Button */}
        <Button variant="ghost" asChild className="mb-8">
          <Link href="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Link>
        </Button>

        {/* Who We Are Section */}
        <Card className="glass-card border-0 rounded-2xl mb-12">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-green-600 flex items-center gap-3">
              <Users className="h-8 w-8" />
              Who We Are
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 text-gray-700 leading-relaxed">
            <p className="text-lg">
              Welcome to Venda Shop Kenya, a premier wholesale distribution company owned and operated by <strong>Venda Sales Limited</strong>. Established with a vision to revolutionize the wholesale industry in Kenya, we have grown to become a trusted partner for businesses seeking quality products, competitive pricing, and exceptional service.
            </p>
            <p>
              Located at Blessed House on Thika Road, directly opposite the iconic Garden City Mall in Nairobi, we are strategically positioned to serve businesses across the region with speed and efficiency. Our state-of-the-art facility enables us to maintain extensive inventory and ensure rapid order fulfillment for our valued clients.
            </p>
          </CardContent>
        </Card>

        {/* Mission Section */}
        <Card className="glass-card border-0 rounded-2xl mb-12">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-green-600 flex items-center gap-3">
              <Target className="h-8 w-8" />
              Our Mission
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg text-gray-700 leading-relaxed">
              To empower businesses across Kenya by providing access to high-quality wholesale products at competitive prices, backed by reliable delivery and outstanding customer service. We are committed to building lasting partnerships that drive mutual growth and success.
            </p>
          </CardContent>
        </Card>

        {/* What We Do Section */}
        <Card className="glass-card border-0 rounded-2xl mb-12">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-green-600 flex items-center gap-3">
              <Package className="h-8 w-8" />
              What We Do
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-gray-700 leading-relaxed">
            <p>
              Venda Shop specializes in wholesale distribution, serving retailers, resellers, and businesses that require bulk purchasing solutions. We understand that in the fast-paced world of business, time is money. That's why we've built our operations around efficiency, reliability, and customer satisfaction.
            </p>
            <p>
              Our comprehensive product range spans multiple categories, carefully curated to meet the diverse needs of our business clients. Whether you're a small retailer looking to stock your shelves or a large organization managing procurement, we have the inventory, expertise, and logistics to support your success.
            </p>
          </CardContent>
        </Card>

        {/* Statistics Section */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
          {stats.map((stat, index) => (
            <Card key={index} className="glass-card border-0 rounded-2xl text-center hover:scale-105 transition-transform duration-300">
              <CardContent className="p-6">
                <stat.icon className={`h-12 w-12 mx-auto mb-4 ${stat.color}`} />
                <div className="text-3xl font-black mb-2 gradient-text">{stat.value}</div>
                <div className="text-sm text-muted-foreground font-medium">{stat.label}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Our Values Section */}
        <Card className="glass-card border-0 rounded-2xl mb-12">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-green-600 text-center mb-8">Our Values</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {values.map((value, index) => (
                <Card key={index} className={`border-2 ${value.color.split(' ')[1]} ${value.color.split(' ')[2]} hover:scale-105 transition-all duration-300`}>
                  <CardContent className="p-6 text-center">
                    <div className={`w-16 h-16 rounded-full ${value.color.split(' ')[0]} flex items-center justify-center mx-auto mb-4`}>
                      <value.icon className={`h-8 w-8 ${value.color.split(' ')[2]}`} />
                    </div>
                    <h3 className="text-xl font-bold mb-3 text-gray-800">{value.title}</h3>
                    <p className="text-gray-600 leading-relaxed">{value.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Why Choose Venda Shop Kenya - SEO Section */}
        <Card className="glass-card border-0 rounded-2xl mb-12">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-green-600 text-center mb-8">Why Choose Venda Shop Kenya?</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
              <div className="text-center">
                <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                  <Target className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Wholesale Prices</h3>
                <p className="text-gray-600 leading-relaxed">
                  Get the best wholesale prices in Kenya on electronics, fashion, home goods, and more. Save up to 50% on bulk orders across Nairobi, Mombasa, and Kisumu.
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                  <Zap className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Fast Delivery</h3>
                <p className="text-gray-600 leading-relaxed">
                  Quick delivery across all major cities in Kenya. Track your order in real-time and get your wholesale products delivered to your doorstep.
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Quality Products</h3>
                <p className="text-gray-600 leading-relaxed">
                  All products are verified for quality. Shop with confidence knowing you're getting authentic wholesale products at unbeatable prices.
                </p>
              </div>
            </div>

            <div className="bg-green-50 rounded-2xl p-8 border border-green-200">
              <h3 className="text-2xl font-bold mb-6 text-green-800">
                Wholesale Products Available in Kenya
              </h3>
              <p className="text-lg mb-6 text-gray-700 leading-relaxed">
                Venda Shop Kenya is your trusted online wholesale marketplace. We offer a wide range of products for bulk buying including:
              </p>
              <div className="grid md:grid-cols-2 gap-4 text-lg mb-6">
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600 mt-1 flex-shrink-0" />
                  <span className="text-gray-700">Wholesale Electronics & Gadgets in Kenya</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600 mt-1 flex-shrink-0" />
                  <span className="text-gray-700">Fashion & Clothing in Bulk</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600 mt-1 flex-shrink-0" />
                  <span className="text-gray-700">Home & Kitchen Appliances</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600 mt-1 flex-shrink-0" />
                  <span className="text-gray-700">Beauty & Personal Care Products</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600 mt-1 flex-shrink-0" />
                  <span className="text-gray-700">Office Supplies & Equipment</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600 mt-1 flex-shrink-0" />
                  <span className="text-gray-700">Sports & Outdoor Gear</span>
                </div>
              </div>
              <p className="text-lg text-gray-700 leading-relaxed">
                Whether you're in Nairobi, Mombasa, Kisumu, or any other city in Kenya, Venda Shop delivers quality wholesale products at prices you can afford. Start buying in bulk today and enjoy massive discounts!
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Additional Benefits Section */}
        <Card className="glass-card border-0 rounded-2xl mb-12">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-green-600 text-center mb-8">Additional Benefits</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {whyChooseUs.map((item, index) => (
                <div key={index} className="flex gap-4 p-6 bg-white rounded-xl border border-gray-100 hover:shadow-lg transition-shadow duration-300">
                  <div className="w-12 h-12 rounded-lg bg-green-100 flex items-center justify-center flex-shrink-0">
                    <item.icon className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-800 mb-2">{item.title}</h3>
                    <p className="text-gray-600 leading-relaxed">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Our Commitment Section */}
        <Card className="glass-card border-0 rounded-2xl mb-12">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-green-600 flex items-center gap-3">
              <Handshake className="h-8 w-8" />
              Our Commitment to You
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-gray-700 leading-relaxed">
            <p>
              At Venda Shop, we understand that your business depends on reliable suppliers who deliver on their promises. We don't just sell products; we build relationships. Our team is dedicated to understanding your unique needs and providing personalized solutions that help your business thrive.
            </p>
            <p>
              We're constantly evolving, expanding our product range, improving our logistics, and enhancing our technology to serve you better. When you partner with Venda Shop, you're partnering with a team that's invested in your long-term success.
            </p>
          </CardContent>
        </Card>

        {/* Our Location Section */}
        <Card className="glass-card border-0 rounded-2xl mb-12">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-green-600 flex items-center gap-3">
              <MapPin className="h-8 w-8" />
              Our Location
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-4">
                <p className="text-gray-700 leading-relaxed">
                  Conveniently located at Blessed House on Thika Road, directly opposite Garden City Mall in Nairobi, our location provides easy access for clients who wish to visit us in person. Our strategic position also enables efficient distribution across Nairobi and surrounding areas, ensuring prompt delivery to your business premises.
                </p>
                <Card className="bg-green-50 border-green-200">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <MapPin className="h-5 w-5 text-green-600 mt-1" />
                      <div>
                        <h4 className="font-semibold text-green-800 mb-1">Address</h4>
                        <p className="text-gray-700">Blessed House, Thika Road, Opposite Garden City Mall, Nairobi, Kenya</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
              <div className="bg-gray-100 rounded-xl p-8 flex items-center justify-center">
                <div className="text-center">
                  <Building2 className="h-24 w-24 text-green-600 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-gray-800 mb-2">Visit Our Facility</h3>
                  <p className="text-gray-600">State-of-the-art warehouse and office space</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Call to Action Section */}
        <Card className="glass-card border-0 rounded-2xl text-center">
          <CardContent className="p-12">
            <h2 className="text-3xl font-bold mb-4">
              <span className="gradient-cta-text">Ready to Partner with Us?</span>
            </h2>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Join hundreds of businesses that trust Venda Shop for their wholesale needs. Experience the difference that quality products, competitive pricing, and exceptional service can make.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                asChild
                size="lg"
                className="bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-8 rounded-2xl text-lg hover:scale-105 transition-all duration-300"
              >
                <Link href="/">
                  <ShoppingCart className="mr-2 h-5 w-5" />
                  Start Shopping
                </Link>
              </Button>
              <Button 
                variant="outline"
                size="lg"
                className="border-green-600 text-green-600 hover:bg-green-50 font-bold py-4 px-8 rounded-2xl text-lg hover:scale-105 transition-all duration-300"
                asChild
              >
                <a href="mailto:vendas@vendachain.com">
                  <Mail className="mr-2 h-5 w-5" />
                  Contact Us
                </a>
              </Button>
            </div>
            
            {/* Contact Options */}
            <div className="mt-8 pt-8 border-t border-gray-200">
              <p className="text-gray-600 mb-4">Get in touch with us:</p>
              <div className="flex flex-wrap justify-center gap-6">
                <a 
                  href="mailto:vendas@vendachain.com" 
                  className="flex items-center gap-2 text-green-600 hover:text-green-700 transition-colors"
                >
                  <Mail className="h-4 w-4" />
                  vendas@vendachain.com
                </a>
                <a 
                  href="tel:+254706242439" 
                  className="flex items-center gap-2 text-green-600 hover:text-green-700 transition-colors"
                >
                  <Phone className="h-4 w-4" />
                  +254 706 242 439
                </a>
                <a 
                  href="https://wa.me/254716212152" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-green-600 hover:text-green-700 transition-colors"
                >
                  <MessageSquare className="h-4 w-4" />
                  WhatsApp
                </a>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Back to Top Button */}
        <div className="text-center mt-8">
          <Button 
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            Back to Top
          </Button>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { 
  ArrowLeft, 
  Mail, 
  Phone, 
  MessageSquare, 
  MapPin, 
  Clock,
  Send,
  CheckCircle,
  Building2,
  Users,
  Headphones
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    subject: "",
    message: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Simulate form submission
    await new Promise(resolve => setTimeout(resolve, 2000));

    toast.success("Message sent successfully! We'll get back to you within 24 hours.");
    
    // Reset form
    setFormData({
      name: "",
      email: "",
      phone: "",
      company: "",
      subject: "",
      message: ""
    });
    
    setIsSubmitting(false);
  };

  const contactMethods = [
    {
      icon: Mail,
      title: "Email Us",
      description: "Send us an email for general inquiries",
      contact: "vendas@vendachain.com",
      action: "mailto:vendas@vendachain.com",
      color: "bg-blue-50 border-blue-200 text-blue-600"
    },
    {
      icon: MessageSquare,
      title: "WhatsApp",
      description: "Chat with us instantly on WhatsApp",
      contact: "+254 716 212 152",
      action: "https://wa.me/254716212152",
      color: "bg-green-50 border-green-200 text-green-600"
    },
    {
      icon: Phone,
      title: "Call Us",
      description: "Speak directly with our team",
      contact: "+254 706 242 439",
      action: "tel:+254706242439",
      color: "bg-purple-50 border-purple-200 text-purple-600"
    },
    {
      icon: MapPin,
      title: "Visit Us",
      description: "Come to our office location",
      contact: "Blessed House, Thika Road, Opposite Garden City Mall, Nairobi",
      action: "https://maps.google.com/?q=Blessed+House+Thika+Road+Garden+City+Mall+Nairobi",
      color: "bg-orange-50 border-orange-200 text-orange-600"
    }
  ];

  const businessHours = [
    { day: "Monday - Friday", hours: "8:00 AM - 6:00 PM" },
    { day: "Saturday", hours: "9:00 AM - 5:00 PM" },
    { day: "Sunday", hours: "10:00 AM - 4:00 PM" },
    { day: "Emergency Support", hours: "24/7 Available" }
  ];

  const departments = [
    {
      icon: Users,
      title: "Sales Team",
      description: "Product inquiries and bulk orders",
      contact: "sales@vendachain.com"
    },
    {
      icon: Headphones,
      title: "Customer Support",
      description: "Order assistance and general help",
      contact: "support@vendachain.com"
    },
    {
      icon: Building2,
      title: "Business Partnerships",
      description: "Supplier and partnership opportunities",
      contact: "partnerships@vendachain.com"
    }
  ];

  return (
    <div className="min-h-screen pt-32 pb-16" style={{ background: '#FAFAFA' }}>
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-6">
            <Mail className="h-12 w-12 text-green-600 mr-3" />
            <h1 className="text-4xl md:text-5xl font-black">
              <span className="gradient-cta-text">Contact Us</span>
            </h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            Get in touch with our team. We're here to help your business succeed.
          </p>
        </div>

        {/* Back Button */}
        <Button variant="ghost" asChild className="mb-8">
          <Link href="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Link>
        </Button>

        {/* Contact Methods Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {contactMethods.map((method, index) => (
            <Card key={index} className={`border-2 ${method.color.split(' ')[1]} ${method.color.split(' ')[2]} hover:scale-105 transition-all duration-300 cursor-pointer`}>
              <a 
                href={method.action}
                target={method.action.startsWith('http') ? '_blank' : '_self'}
                rel={method.action.startsWith('http') ? 'noopener noreferrer' : ''}
                className="block"
              >
                <CardContent className="p-6 text-center">
                  <div className={`w-16 h-16 rounded-full ${method.color.split(' ')[0]} flex items-center justify-center mx-auto mb-4`}>
                    <method.icon className={`h-8 w-8 ${method.color.split(' ')[2]}`} />
                  </div>
                  <h3 className="text-lg font-bold mb-2 text-gray-800">{method.title}</h3>
                  <p className="text-sm text-gray-600 mb-3">{method.description}</p>
                  <p className={`text-sm font-medium ${method.color.split(' ')[2]} break-words`}>
                    {method.contact}
                  </p>
                </CardContent>
              </a>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Form */}
          <Card className="glass-card border-0 rounded-2xl">
            <CardHeader>
              <CardTitle className="text-2xl font-bold text-green-600 flex items-center gap-3">
                <Send className="h-6 w-6" />
                Send us a Message
              </CardTitle>
              <p className="text-muted-foreground">
                Fill out the form below and we'll get back to you within 24 hours.
              </p>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name" className="text-gray-700 font-medium">Full Name *</Label>
                    <Input
                      id="name"
                      name="name"
                      type="text"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      className="mt-1"
                      placeholder="Your full name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email" className="text-gray-700 font-medium">Email Address *</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      className="mt-1"
                      placeholder="your@email.com"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="phone" className="text-gray-700 font-medium">Phone Number</Label>
                    <Input
                      id="phone"
                      name="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className="mt-1"
                      placeholder="+254 xxx xxx xxx"
                    />
                  </div>
                  <div>
                    <Label htmlFor="company" className="text-gray-700 font-medium">Company Name</Label>
                    <Input
                      id="company"
                      name="company"
                      type="text"
                      value={formData.company}
                      onChange={handleInputChange}
                      className="mt-1"
                      placeholder="Your company name"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="subject" className="text-gray-700 font-medium">Subject *</Label>
                  <Input
                    id="subject"
                    name="subject"
                    type="text"
                    value={formData.subject}
                    onChange={handleInputChange}
                    required
                    className="mt-1"
                    placeholder="What is this regarding?"
                  />
                </div>

                <div>
                  <Label htmlFor="message" className="text-gray-700 font-medium">Message *</Label>
                  <Textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleInputChange}
                    required
                    className="mt-1 min-h-[120px]"
                    placeholder="Tell us how we can help you..."
                  />
                </div>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 text-lg rounded-xl transition-all duration-300 hover:scale-105"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="mr-2 h-5 w-5" />
                      Send Message
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Additional Information */}
          <div className="space-y-8">
            {/* Business Hours */}
            <Card className="glass-card border-0 rounded-2xl">
              <CardHeader>
                <CardTitle className="text-2xl font-bold text-green-600 flex items-center gap-3">
                  <Clock className="h-6 w-6" />
                  Business Hours
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {businessHours.map((schedule, index) => (
                    <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span className="font-medium text-gray-800">{schedule.day}</span>
                      <span className="text-green-600 font-semibold">{schedule.hours}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center gap-2 text-green-800">
                    <CheckCircle className="h-5 w-5" />
                    <span className="font-medium">24/7 Emergency Support Available</span>
                  </div>
                  <p className="text-green-700 text-sm mt-1">
                    For urgent matters, contact us anytime via WhatsApp
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Department Contacts */}
            <Card className="glass-card border-0 rounded-2xl">
              <CardHeader>
                <CardTitle className="text-2xl font-bold text-green-600">Department Contacts</CardTitle>
                <p className="text-muted-foreground">
                  Reach out to the right team for faster assistance
                </p>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {departments.map((dept, index) => (
                    <div key={index} className="flex gap-4 p-4 bg-white rounded-lg border border-gray-100">
                      <div className="w-12 h-12 rounded-lg bg-green-100 flex items-center justify-center flex-shrink-0">
                        <dept.icon className="h-6 w-6 text-green-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-gray-800 mb-1">{dept.title}</h3>
                        <p className="text-gray-600 text-sm mb-2">{dept.description}</p>
                        <a 
                          href={`mailto:${dept.contact}`}
                          className="text-green-600 hover:text-green-700 text-sm font-medium hover:underline"
                        >
                          {dept.contact}
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Quick Response Promise */}
            <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-0 rounded-2xl">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">Quick Response Guarantee</h3>
                <p className="text-gray-600 leading-relaxed">
                  We respond to all inquiries within <strong>24 hours</strong>. For urgent matters, 
                  contact us via WhatsApp for immediate assistance.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Location Map Placeholder */}
        <Card className="glass-card border-0 rounded-2xl mt-12">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-green-600 flex items-center gap-3">
              <MapPin className="h-6 w-6" />
              Our Location
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Visit Our Office</h3>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-green-600 mt-1" />
                    <div>
                      <p className="font-medium text-gray-800">Address</p>
                      <p className="text-gray-600">Blessed House, Thika Road</p>
                      <p className="text-gray-600">Opposite Garden City Mall</p>
                      <p className="text-gray-600">Nairobi, Kenya</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Building2 className="h-5 w-5 text-green-600" />
                    <div>
                      <p className="font-medium text-gray-800">Landmark</p>
                      <p className="text-gray-600">Directly opposite Garden City Mall</p>
                    </div>
                  </div>
                </div>
                <Button 
                  asChild
                  className="mt-6 bg-green-600 hover:bg-green-700"
                >
                  <a 
                    href="https://maps.google.com/?q=Blessed+House+Thika+Road+Garden+City+Mall+Nairobi"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MapPin className="mr-2 h-4 w-4" />
                    Get Directions
                  </a>
                </Button>
              </div>
              <div className="bg-gray-100 rounded-xl p-8 flex items-center justify-center min-h-[300px]">
                <div className="text-center">
                  <MapPin className="h-24 w-24 text-green-600 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-gray-800 mb-2">Interactive Map</h3>
                  <p className="text-gray-600 mb-4">Click "Get Directions" to view our location on Google Maps</p>
                  <Button 
                    variant="outline"
                    asChild
                    className="border-green-600 text-green-600 hover:bg-green-50"
                  >
                    <a 
                      href="https://maps.google.com/?q=Blessed+House+Thika+Road+Garden+City+Mall+Nairobi"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Open in Google Maps
                    </a>
                  </Button>
                </div>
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

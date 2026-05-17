"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Shield, Mail, Phone, MapPin } from "lucide-react";
import Link from "next/link";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen pt-32 pb-16" style={{ background: '#FAFAFA' }}>
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <Shield className="h-12 w-12 text-green-600 mr-3" />
            <h1 className="text-3xl md:text-4xl font-black">
              <span className="gradient-cta-text">Privacy Policy</span>
            </h1>
          </div>
          <p className="text-muted-foreground">Last Updated: October 20, 2025</p>
        </div>

        {/* Back Button */}
        <Button variant="ghost" asChild className="mb-6">
          <Link href="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Link>
        </Button>

        {/* Privacy Policy Content */}
        <Card className="glass-card border-0 rounded-2xl">
          <CardContent className="p-8 space-y-8">
            {/* Introduction */}
            <section>
              <h2 className="text-2xl font-bold text-green-600 mb-4">1. Introduction</h2>
              <p className="text-gray-700 leading-relaxed">
                Welcome to Venda Shop Kenya, an e-commerce platform owned and operated by Venda Sales Ltd. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our platform and services.
              </p>
            </section>

            {/* Information We Collect */}
            <section>
              <h2 className="text-2xl font-bold text-green-600 mb-4">2. Information We Collect</h2>
              
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">2.1 Personal Information</h3>
                  <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                    <li><strong>Account Information:</strong> Name, email address, phone number, shipping address, and billing information.</li>
                    <li><strong>Transaction Information:</strong> Purchase history, order details, payment information, and delivery preferences.</li>
                    <li><strong>Seller Information:</strong> For merchants using our platform, additional business information such as business name, tax identification numbers, and bank account details.</li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">2.2 Automatically Collected Information</h3>
                  <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                    <li><strong>Device Information:</strong> IP address, browser type, operating system, and device identifiers.</li>
                    <li><strong>Usage Data:</strong> Browsing history on our platform, search queries, and interaction with products and features.</li>
                    <li><strong>Location Data:</strong> General location information derived from your IP address or more precise location when permitted.</li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">2.3 Payment Information</h3>
                  <p className="text-gray-700 leading-relaxed">
                    When you make purchases through Venda Shop, we process payment information through secure payment processors. For credit card payments, we do not store complete credit card details on our servers. For MPESA transactions, we collect the necessary information to complete the transaction.
                  </p>
                </div>
              </div>
            </section>

            {/* How We Use Your Information */}
            <section>
              <h2 className="text-2xl font-bold text-green-600 mb-4">3. How We Use Your Information</h2>
              <p className="text-gray-700 mb-3">We use your information to:</p>
              <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                <li>Process and fulfill orders</li>
                <li>Calculate and collect delivery fees based on weight, fragility, or bulkiness of items</li>
                <li>Send order confirmations, delivery updates, and receipts via email and SMS</li>
                <li>Manage your account and provide customer support</li>
                <li>Improve our platform and services</li>
                <li>Personalize your shopping experience</li>
                <li>Process seller commissions (7% on each product purchased)</li>
                <li>Comply with legal obligations</li>
              </ul>
            </section>

            {/* Information Sharing */}
            <section>
              <h2 className="text-2xl font-bold text-green-600 mb-4">4. Information Sharing and Disclosure</h2>
              
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">4.1 Service Providers</h3>
                  <p className="text-gray-700 mb-2">We share information with third-party service providers that help us operate our business, including:</p>
                  <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                    <li>Payment processors</li>
                    <li>Delivery and logistics companies</li>
                    <li>Marketing and communication services</li>
                    <li>Cloud hosting and data storage providers</li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">4.2 Sellers</h3>
                  <p className="text-gray-700">
                    When you make a purchase, we share necessary information with the relevant seller to fulfill your order.
                  </p>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">4.3 Legal Requirements</h3>
                  <p className="text-gray-700">
                    We may disclose your information if required by law, regulation, legal process, or governmental request.
                  </p>
                </div>
              </div>
            </section>

            {/* Data Security */}
            <section>
              <h2 className="text-2xl font-bold text-green-600 mb-4">5. Data Security</h2>
              <p className="text-gray-700 leading-relaxed">
                We implement appropriate technical and organizational measures to protect your personal information. However, no electronic transmission or storage system is completely secure, and we cannot guarantee absolute security.
              </p>
            </section>

            {/* Your Rights */}
            <section>
              <h2 className="text-2xl font-bold text-green-600 mb-4">6. Your Rights and Choices</h2>
              <p className="text-gray-700 mb-3">Depending on your location, you may have rights to:</p>
              <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                <li>Access the personal information we hold about you</li>
                <li>Correct inaccurate or incomplete information</li>
                <li>Request deletion of your personal information</li>
                <li>Opt out of marketing communications</li>
                <li>Lodge a complaint with a supervisory authority</li>
              </ul>
              <p className="text-gray-700 mt-3">
                To exercise these rights, please contact us using the information in Section 10.
              </p>
            </section>

            {/* Cookies */}
            <section>
              <h2 className="text-2xl font-bold text-green-600 mb-4">7. Cookies and Similar Technologies</h2>
              <p className="text-gray-700 leading-relaxed">
                We use cookies and similar technologies to enhance your experience, gather information about users, and improve our services. You can control cookies through your browser settings.
              </p>
            </section>

            {/* International Transfers */}
            <section>
              <h2 className="text-2xl font-bold text-green-600 mb-4">8. International Data Transfers</h2>
              <p className="text-gray-700 leading-relaxed">
                Your information may be transferred to, stored, and processed in countries other than the one in which you reside. We ensure appropriate safeguards are in place for such transfers.
              </p>
            </section>

            {/* Policy Changes */}
            <section>
              <h2 className="text-2xl font-bold text-green-600 mb-4">9. Changes to This Privacy Policy</h2>
              <p className="text-gray-700 leading-relaxed">
                We may update this Privacy Policy from time to time. The most current version will be posted on our website with the effective date.
              </p>
            </section>

            {/* Contact Information */}
            <section>
              <h2 className="text-2xl font-bold text-green-600 mb-4">10. Contact Us</h2>
              <p className="text-gray-700 mb-4">
                If you have questions about this Privacy Policy or our privacy practices, please contact us at:
              </p>
              
              <Card className="bg-green-50 border-green-200">
                <CardContent className="p-6">
                  <h3 className="font-bold text-green-800 mb-4">Venda Sales Ltd</h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <MapPin className="h-5 w-5 text-green-600" />
                      <span className="text-gray-700">Blessed House, Thika Road, Opposite Garden City Mall</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Mail className="h-5 w-5 text-green-600" />
                      <a href="mailto:vendas@vendachain.com" className="text-green-600 hover:underline">
                        vendas@vendachain.com
                      </a>
                    </div>
                    <div className="flex items-center gap-3">
                      <Phone className="h-5 w-5 text-green-600" />
                      <a href="tel:+254716212152" className="text-green-600 hover:underline">
                        +254716212152
                      </a>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </section>

            {/* Additional Sections */}
            <section>
              <h2 className="text-2xl font-bold text-green-600 mb-4">11. SMS and Email Communications</h2>
              <p className="text-gray-700 leading-relaxed">
                By using our platform, you consent to receive transactional messages related to your orders via SMS and email. You can opt out of marketing communications at any time.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-green-600 mb-4">12. Retention of Information</h2>
              <p className="text-gray-700 leading-relaxed">
                We retain your personal information for as long as necessary to fulfill the purposes outlined in this Privacy Policy, unless a longer retention period is required or permitted by law.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-green-600 mb-4">13. Children's Privacy</h2>
              <p className="text-gray-700 leading-relaxed">
                Our services are not directed to children under the age of 18. We do not knowingly collect personal information from children. If you believe we have collected personal information from a child, please contact us immediately.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-green-600 mb-4">14. Seller Information</h2>
              <p className="text-gray-700 leading-relaxed">
                If you are a seller on our platform, we collect and process additional information related to your business operations, commission payments, and sales performance.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-green-600 mb-4">15. Governing Law</h2>
              <p className="text-gray-700 leading-relaxed">
                This Privacy Policy shall be governed by and construed in accordance with the laws of Kenya, without regard to its conflict of law provisions.
              </p>
            </section>
          </CardContent>
        </Card>

        {/* Seller Policy Section */}
        <Card className="glass-card border-0 rounded-2xl mt-8">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-green-600 flex items-center gap-2">
              <Shield className="h-6 w-6" />
              Venda Shop Seller Policy
            </CardTitle>
            <p className="text-muted-foreground">Last Updated: March 11, 2025</p>
          </CardHeader>
          <CardContent className="p-8 space-y-6">
            {/* Seller Policy Content - Condensed for space */}
            <section>
              <h3 className="text-xl font-bold text-green-600 mb-3">1. Introduction</h3>
              <p className="text-gray-700 leading-relaxed">
                This Seller Policy outlines the terms and conditions for merchants ("Sellers") wishing to sell products through Venda Shop, an e-commerce platform owned and operated by Venda Sales Ltd. By registering as a Seller on our platform, you agree to comply with this policy.
              </p>
            </section>

            <section>
              <h3 className="text-xl font-bold text-green-600 mb-3">2. Seller Registration Requirements</h3>
              <div className="space-y-3">
                <h4 className="text-lg font-semibold text-gray-800">2.1 Required Information</h4>
                <p className="text-gray-700 mb-2">All Sellers must provide the following information during the onboarding process:</p>
                <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                  <li>Business name (as registered)</li>
                  <li>Business registration number or certificate</li>
                  <li>Business permit provided by your county government</li>
                  <li>Kenya Revenue Authority Personal Identification Number (KRA PIN)</li>
                  <li>Primary phone contact</li>
                  <li>Email address</li>
                  <li>Physical business address</li>
                  <li>Bank account information for commission payments</li>
                </ul>
              </div>
            </section>

            <section>
              <h3 className="text-xl font-bold text-green-600 mb-3">3. Commission Structure</h3>
              <div className="space-y-3">
                <h4 className="text-lg font-semibold text-gray-800">3.1 Standard Commission</h4>
                <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                  <li>Venda Shop charges a 7% commission on the selling price of each product sold through the platform</li>
                  <li>Commission is automatically calculated and deducted from the payment before disbursement to the Seller</li>
                </ul>
              </div>
            </section>

            <section>
              <h3 className="text-xl font-bold text-green-600 mb-3">4. Payment Terms</h3>
              <div className="space-y-3">
                <h4 className="text-lg font-semibold text-gray-800">4.1 Confirmation-Based Payments</h4>
                <p className="text-gray-700 leading-relaxed">
                  Sellers will receive payment only after customers have confirmed receipt of purchased items in good condition. The confirmation period allows customers 48 hours after delivery to inspect and confirm the condition of their items.
                </p>
              </div>
            </section>

            <section>
              <h3 className="text-xl font-bold text-green-600 mb-3">Contact Information</h3>
              <p className="text-gray-700 mb-3">For questions regarding the Seller Policy, please contact:</p>
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-gray-700">
                  <strong>Seller Support Team</strong><br />
                  Email: <a href="mailto:sellers@vendashop.com" className="text-green-600 hover:underline">sellers@vendashop.com</a>
                </p>
              </div>
            </section>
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

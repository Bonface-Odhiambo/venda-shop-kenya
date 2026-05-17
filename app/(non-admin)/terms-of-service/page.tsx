"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, FileText, Mail, Phone, MapPin, MessageSquare } from "lucide-react";
import Link from "next/link";

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen pt-32 pb-16" style={{ background: '#FAFAFA' }}>
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <FileText className="h-12 w-12 text-green-600 mr-3" />
            <h1 className="text-3xl md:text-4xl font-black">
              <span className="gradient-cta-text">Terms of Service</span>
            </h1>
          </div>
          <p className="text-muted-foreground">Last Updated: October 23, 2025</p>
        </div>

        {/* Back Button */}
        <Button variant="ghost" asChild className="mb-6">
          <Link href="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Link>
        </Button>

        {/* Important Notice */}
        <Card className="border-orange-200 bg-orange-50 mb-8">
          <CardContent className="p-6">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-orange-500 text-white flex items-center justify-center text-sm font-bold mt-1">!</div>
              <div>
                <h3 className="font-bold text-orange-800 mb-2">IMPORTANT</h3>
                <p className="text-orange-700 leading-relaxed">
                  Please read these Terms of Service carefully before using our website or purchasing from Venda Shop. By accessing our website or placing an order, you agree to be bound by these terms.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Terms of Service Content */}
        <Card className="glass-card border-0 rounded-2xl">
          <CardContent className="p-8 space-y-8">
            {/* Company Information */}
            <section>
              <h2 className="text-2xl font-bold text-green-600 mb-4">1. Company Information</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                Venda Shop is owned and operated by Venda Sales Limited, a company duly registered under the laws of Kenya. Our business specializes in wholesale distribution of products to businesses and qualified bulk purchasers.
              </p>
              <Card className="bg-green-50 border-green-200">
                <CardContent className="p-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-green-600" />
                      <span className="text-gray-700"><strong>Registered Address:</strong> Blessed House, Thika Road, Opposite Garden City Mall, Nairobi, Kenya</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-green-600" />
                      <span className="text-gray-700"><strong>Contact Email:</strong> <a href="mailto:vendas@vendachain.com" className="text-green-600 hover:underline">vendas@vendachain.com</a></span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-green-600" />
                      <span className="text-gray-700"><strong>Phone:</strong> <a href="tel:+254706242439" className="text-green-600 hover:underline">+254 706 242 439</a></span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </section>

            {/* Acceptance of Terms */}
            <section>
              <h2 className="text-2xl font-bold text-green-600 mb-4">2. Acceptance of Terms</h2>
              <p className="text-gray-700 leading-relaxed">
                By accessing, browsing, or placing an order through Venda Shop's website or any of our sales channels, you acknowledge that you have read, understood, and agree to be bound by these Terms of Service and all applicable laws and regulations. If you do not agree with these terms, you must not use our services.
              </p>
            </section>

            {/* Wholesale Business Model */}
            <section>
              <h2 className="text-2xl font-bold text-green-600 mb-4">3. Wholesale Business Model</h2>
              <p className="text-gray-700 mb-3">Venda Shop operates as a wholesale distributor. Our services are intended for:</p>
              <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4 mb-4">
                <li>Registered businesses</li>
                <li>Retailers and resellers</li>
                <li>Organizations making bulk purchases</li>
                <li>Other qualified commercial buyers</li>
              </ul>
              <p className="text-gray-700 leading-relaxed">
                We reserve the right to refuse service, cancel orders, or require additional verification for any customer at our sole discretion.
              </p>
            </section>

            {/* Account Registration */}
            <section>
              <h2 className="text-2xl font-bold text-green-600 mb-4">4. Account Registration and Use</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">4.1 Account Creation</h3>
                  <p className="text-gray-700 mb-2">To place orders, you may be required to create an account. You agree to:</p>
                  <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                    <li>Provide accurate, current, and complete information</li>
                    <li>Maintain and promptly update your account information</li>
                    <li>Keep your password secure and confidential</li>
                    <li>Accept responsibility for all activities under your account</li>
                    <li>Notify us immediately of any unauthorized use</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">4.2 Account Termination</h3>
                  <p className="text-gray-700 leading-relaxed">
                    We reserve the right to suspend or terminate your account at any time for violation of these terms, fraudulent activity, or any other reason we deem necessary to protect our business interests.
                  </p>
                </div>
              </div>
            </section>

            {/* Orders and Pricing */}
            <section>
              <h2 className="text-2xl font-bold text-green-600 mb-4">5. Orders and Pricing</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">5.1 Order Acceptance</h3>
                  <p className="text-gray-700 mb-2">All orders are subject to acceptance by Venda Sales Limited. We reserve the right to refuse or cancel any order for any reason, including but not limited to:</p>
                  <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                    <li>Product availability</li>
                    <li>Errors in pricing or product information</li>
                    <li>Credit or fraud concerns</li>
                    <li>Failure to meet minimum order requirements</li>
                    <li>Delivery location restrictions</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">5.2 Pricing</h3>
                  <p className="text-gray-700 leading-relaxed">
                    All prices are stated in Kenya Shillings (KES) and are subject to change without notice. While we make every effort to ensure accuracy, pricing errors may occur. If we discover a pricing error after you have placed an order, we will notify you and give you the option to proceed at the correct price or cancel your order with a full refund.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">5.3 Minimum Orders</h3>
                  <p className="text-gray-700 leading-relaxed">
                    As a wholesale operation, minimum order quantities or values may apply. These requirements will be clearly communicated on our website or during the ordering process.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">5.4 Order Confirmation</h3>
                  <p className="text-gray-700 leading-relaxed">
                    Upon placing an order, you will receive an order confirmation via email or SMS. This confirmation does not constitute acceptance of your order. Order acceptance occurs when we dispatch the goods or send a separate acceptance notification.
                  </p>
                </div>
              </div>
            </section>

            {/* Payment Terms */}
            <section>
              <h2 className="text-2xl font-bold text-green-600 mb-4">6. Payment Terms</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">6.1 Payment Methods</h3>
                  <p className="text-gray-700 leading-relaxed">
                    We accept payment through methods specified on our website or communicated during the ordering process. Payment must be received before dispatch unless credit terms have been explicitly approved in writing.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">6.2 Credit Terms</h3>
                  <p className="text-gray-700 leading-relaxed">
                    Credit facilities, if offered, are subject to approval and separate credit agreements. Late payments may incur interest charges and collection fees as permitted by law.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">6.3 Failed Payments</h3>
                  <p className="text-gray-700 leading-relaxed">
                    If payment fails or is declined, we reserve the right to cancel your order and suspend your account until payment is received.
                  </p>
                </div>
              </div>
            </section>

            {/* Delivery and Shipping */}
            <section>
              <h2 className="text-2xl font-bold text-green-600 mb-4">7. Delivery and Shipping</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">7.1 Delivery Timeframes</h3>
                  <p className="text-gray-700 mb-2">We aim to deliver orders within 24 to 72 hours from order confirmation. These timeframes are estimates and not guarantees. Delivery times may vary based on:</p>
                  <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                    <li>Delivery location</li>
                    <li>Product availability</li>
                    <li>Weather conditions</li>
                    <li>Traffic and road conditions</li>
                    <li>Security concerns</li>
                    <li>Force majeure events</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">7.2 Delivery Areas</h3>
                  <p className="text-gray-700 leading-relaxed">
                    We deliver to specified areas within Kenya. Delivery to certain locations may incur additional charges or may not be available. We reserve the right to refuse delivery to any location at our discretion.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">7.3 Risk and Title</h3>
                  <p className="text-gray-700 leading-relaxed">
                    Risk of loss and title for products pass to you upon delivery. You are responsible for inspecting deliveries upon receipt.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">7.4 Failed Deliveries</h3>
                  <p className="text-gray-700 leading-relaxed">
                    If delivery fails due to incorrect address information, recipient unavailability, or refusal to accept delivery, you will be responsible for any additional delivery charges. We may cancel the order and charge a restocking fee if redelivery is not arranged within a reasonable timeframe.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">7.5 Delivery Verification</h3>
                  <p className="text-gray-700 leading-relaxed">
                    Upon delivery, you or your authorized representative must sign for receipt of goods. This signature confirms that the delivery was received in apparent good condition. Any discrepancies must be noted at the time of delivery.
                  </p>
                </div>
              </div>
            </section>

            {/* Product Information */}
            <section>
              <h2 className="text-2xl font-bold text-green-600 mb-4">8. Product Information and Availability</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">8.1 Product Descriptions</h3>
                  <p className="text-gray-700 leading-relaxed">
                    We strive to provide accurate product descriptions, images, and specifications. However, we do not warrant that product descriptions, images, or other content are accurate, complete, current, or error-free.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">8.2 Product Availability</h3>
                  <p className="text-gray-700 leading-relaxed">
                    Product availability is subject to change without notice. If a product becomes unavailable after you place an order, we will notify you and offer a substitute, backorder, or refund.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">8.3 Product Changes</h3>
                  <p className="text-gray-700 leading-relaxed">
                    Manufacturers may change product specifications, packaging, or formulations without notice. We are not responsible for such changes.
                  </p>
                </div>
              </div>
            </section>

            {/* Returns and Refunds */}
            <section>
              <h2 className="text-2xl font-bold text-green-600 mb-4">9. Returns, Refunds, and Exchanges</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">9.1 Inspection Upon Delivery</h3>
                  <p className="text-gray-700 leading-relaxed">
                    You must inspect all products immediately upon delivery. Claims for damaged, defective, or incorrect products must be reported within 24 hours of delivery.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">9.2 Return Conditions</h3>
                  <p className="text-gray-700 mb-2">Returns are accepted only under the following conditions:</p>
                  <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                    <li>Products are damaged or defective</li>
                    <li>Incorrect products were delivered</li>
                    <li>Products are materially different from what was ordered</li>
                    <li>Products are still in original, unopened packaging (where applicable)</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">9.3 Non-Returnable Items</h3>
                  <p className="text-gray-700 mb-2">The following items are not eligible for return:</p>
                  <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                    <li>Perishable goods</li>
                    <li>Products with broken seals or tampered packaging</li>
                    <li>Custom or special orders</li>
                    <li>Products damaged due to misuse or negligence</li>
                    <li>Items past the return window</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">9.4 Return Process</h3>
                  <p className="text-gray-700 leading-relaxed">
                    To initiate a return, contact us immediately via email or phone. You must provide photographic evidence of damage or defects. Returns must be authorized by us before shipping products back. Unauthorized returns will not be accepted.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">9.5 Refunds</h3>
                  <p className="text-gray-700 leading-relaxed">
                    Approved refunds will be processed within 7-14 business days to the original payment method. Shipping charges are non-refundable unless the return is due to our error.
                  </p>
                </div>
              </div>
            </section>

            {/* Limitation of Liability */}
            <section>
              <h2 className="text-2xl font-bold text-green-600 mb-4">10. Limitation of Liability</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">10.1 Disclaimer of Warranties</h3>
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <p className="text-gray-700 font-medium">
                      OUR PRODUCTS AND SERVICES ARE PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, OR NON-INFRINGEMENT.
                    </p>
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">10.2 Liability Limitations</h3>
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <p className="text-gray-700 font-medium mb-2">
                      TO THE MAXIMUM EXTENT PERMITTED BY LAW, VENDA SALES LIMITED SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING BUT NOT LIMITED TO LOSS OF PROFITS, DATA, USE, OR OTHER INTANGIBLE LOSSES RESULTING FROM:
                    </p>
                    <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                      <li>Your use or inability to use our products or services</li>
                      <li>Delivery delays or failures</li>
                      <li>Product defects or quality issues beyond our control</li>
                      <li>Unauthorized access to your account or data</li>
                      <li>Any third-party conduct or content</li>
                    </ul>
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">10.3 Maximum Liability</h3>
                  <p className="text-gray-700 leading-relaxed">
                    Our total liability for any claim arising from your use of our products or services shall not exceed the amount you paid for the specific products giving rise to the claim.
                  </p>
                </div>
              </div>
            </section>

            {/* Additional Sections - Condensed for space */}
            <section>
              <h2 className="text-2xl font-bold text-green-600 mb-4">11. Indemnification</h2>
              <p className="text-gray-700 leading-relaxed">
                You agree to indemnify, defend, and hold harmless Venda Sales Limited, its officers, directors, employees, agents, and affiliates from any claims, liabilities, damages, losses, costs, or expenses arising from your violation of these terms, applicable laws, misuse of products, false information provided, or infringement of third-party rights.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-green-600 mb-4">12. Communications</h2>
              <p className="text-gray-700 leading-relaxed mb-3">
                By using our services, you consent to receive communications from us via email, SMS, or other electronic means including order confirmations, shipping notifications, account information, promotional offers, and service announcements.
              </p>
              <p className="text-gray-700 leading-relaxed">
                You may opt out of promotional communications but cannot opt out of transactional communications related to your orders or account.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-green-600 mb-4">13. Intellectual Property</h2>
              <p className="text-gray-700 leading-relaxed">
                All content on our website, including text, graphics, logos, images, and software, is the property of Venda Sales Limited or its licensors and is protected by copyright, trademark, and other intellectual property laws. You may not reproduce, distribute, modify, or create derivative works without our express written permission.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-green-600 mb-4">14. Privacy and Data Protection</h2>
              <p className="text-gray-700 leading-relaxed">
                Your use of our services is also governed by our Privacy Policy, which is incorporated into these Terms by reference. We collect, use, and protect your personal information in accordance with applicable data protection laws, including the Kenya Data Protection Act, 2019.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-green-600 mb-4">15. Force Majeure</h2>
              <p className="text-gray-700 leading-relaxed">
                We shall not be liable for any failure or delay in performance due to circumstances beyond our reasonable control, including but not limited to acts of God, natural disasters, war, terrorism, riots, embargoes, acts of civil or military authorities, fire, floods, accidents, pandemics, strikes, or shortages of transportation, facilities, fuel, energy, labor, or materials.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-green-600 mb-4">16. Governing Law and Dispute Resolution</h2>
              <div className="space-y-3">
                <p className="text-gray-700 leading-relaxed">
                  <strong>16.1 Governing Law:</strong> These Terms of Service shall be governed by and construed in accordance with the laws of the Republic of Kenya.
                </p>
                <p className="text-gray-700 leading-relaxed">
                  <strong>16.2 Dispute Resolution:</strong> Any dispute arising from these terms shall first be resolved through good-faith negotiation. If negotiation fails, disputes shall be submitted to arbitration in Nairobi, Kenya, in accordance with the Arbitration Act of Kenya.
                </p>
                <p className="text-gray-700 leading-relaxed">
                  <strong>16.3 Jurisdiction:</strong> You agree to submit to the exclusive jurisdiction of the courts of Kenya for any disputes that cannot be resolved through arbitration.
                </p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-green-600 mb-4">17. Modifications to Terms</h2>
              <p className="text-gray-700 leading-relaxed">
                We reserve the right to modify these Terms of Service at any time. Changes will be effective immediately upon posting to our website. Your continued use of our services after changes are posted constitutes acceptance of the modified terms.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-green-600 mb-4">18-21. Additional Provisions</h2>
              <div className="space-y-3">
                <p className="text-gray-700"><strong>Severability:</strong> If any provision is found invalid, the remaining provisions shall continue in full force.</p>
                <p className="text-gray-700"><strong>Waiver:</strong> Our failure to enforce any right shall not constitute a waiver of that right.</p>
                <p className="text-gray-700"><strong>Entire Agreement:</strong> These terms, together with our Privacy Policy, constitute the entire agreement between parties.</p>
                <p className="text-gray-700"><strong>Assignment:</strong> You may not assign these terms without our written consent. We may assign at our sole discretion.</p>
              </div>
            </section>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card className="glass-card border-0 rounded-2xl mt-8">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-green-600">Questions About These Terms?</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700 mb-4">If you have any questions about these Terms of Service, please contact us:</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-green-600" />
                  <a href="mailto:vendas@vendachain.com" className="text-green-600 hover:underline">
                    vendas@vendachain.com
                  </a>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-green-600" />
                  <a href="tel:+254706242439" className="text-green-600 hover:underline">
                    +254 706 242 439
                  </a>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <MessageSquare className="h-5 w-5 text-green-600" />
                  <a href="https://wa.me/254716212152" className="text-green-600 hover:underline" target="_blank" rel="noopener noreferrer">
                    WhatsApp: +254 716 212 152
                  </a>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin className="h-5 w-5 text-green-600" />
                  <span className="text-gray-700">Blessed House, Thika Road, Opposite Garden City Mall, Nairobi, Kenya</span>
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

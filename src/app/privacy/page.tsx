// Privacy policy for the Nikken Select shop and app (linked from the app and needed for the App Store and Google Play).
export const metadata = { title: 'Privacy policy · Nikken Select' };

export default function Privacy() {
  const h2 = { fontFamily: 'Barlow Condensed, sans-serif', fontStyle: 'italic' as const, textTransform: 'uppercase' as const, fontSize: 22, margin: '26px 0 8px' };
  return (
    <main style={{ paddingBottom: 48 }}><div className="wrap" style={{ maxWidth: 720 }}>
      <section className="section"><span className="eyebrow">Nikken Select · 日研优选</span><h1>Privacy policy</h1>
        <p className="muted" style={{ margin: 0 }}>Last updated 1 December 2026. This policy covers the Nikken Select app and website, operated by NIKKEN Marketing Sdn Bhd, Malaysia.</p></section>
      <h2 style={h2}>What we collect</h2>
      <ul>
        <li>Details you give when you order: name, phone number, email (optional), delivery address and state, and notes.</li>
        <li>Your orders: the parts, quantities, prices, pickup point or delivery, payment method and status.</li>
        <li>For workshop and parts shop accounts: company name, SSM registration number, contact person, phone, email, address and a password (stored only as a secure hash).</li>
        <li>If you allow notifications, a push token so we can tell you when your order is confirmed, ready or shipped.</li>
        <li>The car you choose in "My garage", the cart and your language are kept on your phone only.</li>
      </ul>
      <h2 style={h2}>How we use it</h2>
      <p>To process and deliver your orders, contact you about them (including on WhatsApp), show trade prices to approved workshops and parts shops, run the membership points and tiers, send order notifications, and keep records required for accounting.</p>
      <h2 style={h2}>Who we share it with</h2>
      <p>Only with the services needed to complete your order: the payment processor when you pay online (Stripe), the courier when you choose delivery, and our hosting providers. We do not sell your data.</p>
      <h2 style={h2}>How long we keep it</h2>
      <p>Order records are kept as long as required for accounting and tax purposes. You can delete a workshop account at any time in the app (Me → Delete account); this removes your personal details from the account.</p>
      <h2 style={h2}>Your rights</h2>
      <p>Under Malaysia's Personal Data Protection Act 2010 you can ask to see, correct or delete your personal data. Contact us at sales@nikkenauto.jp or on the WhatsApp number shown in the app.</p>
    </div></main>
  );
}

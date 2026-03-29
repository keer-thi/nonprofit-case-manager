'use client'

import { useEffect, useState } from 'react'

export default function LandingPage() {
  const [visible, setVisible] = useState(false)
  useEffect(() => { setVisible(true) }, [])

  const features = [
    { title: 'AI Scan Intake', desc: 'Snap a photo of any paper form. AI extracts name, phone, demographics, and services requested in 30 seconds.', tag: 'AI', tagColor: '#7c3aed' },
    { title: 'Semantic Search', desc: 'Ask "who needs housing help?" and find results even when notes say "Section 8" or "Habitat for Humanity."', tag: 'AI', tagColor: '#7c3aed' },
    { title: 'Handoff Summaries', desc: 'Staff leaving? AI generates a structured brief — background, services, risks, next steps — from all case notes.', tag: 'AI', tagColor: '#7c3aed' },
    { title: 'Smart Follow-Ups', desc: 'AI reads notes like "will check in next week about food" and auto-creates reminders. Clients never slip through cracks.', tag: 'AI', tagColor: '#7c3aed' },
    { title: 'Reports & Charts', desc: 'Services by type, trends over time, demographics — auto-generated for quarterly funder reports.', tag: 'Core', tagColor: '#059669' },
    { title: 'CSV Import/Export', desc: 'Upload your Excel spreadsheet, import 500 clients in one click. Export anything for grant applications.', tag: 'Core', tagColor: '#059669' },
    { title: 'Role-Based Access', desc: 'Staff can view and create. Admins can delete and configure. RLS enforced at the database level.', tag: 'Security', tagColor: '#475569' },
    { title: 'Audit Trail', desc: 'Every create, update, and delete is logged with who, when, and what changed. HIPAA-adjacent compliance.', tag: 'Security', tagColor: '#475569' },
    { title: 'Configurable Fields', desc: 'NMTSA adds "instrument played." A food bank adds "dietary restrictions." No code changes needed.', tag: 'Core', tagColor: '#059669' },
  ]

  return (
    <div style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', color: '#111', overflowX: 'hidden' }}>

      {/* Nav */}
      <nav style={{ position: 'fixed', top: 0, width: '100%', zIndex: 50, backdropFilter: 'blur(16px)', backgroundColor: 'rgba(255,255,255,0.9)', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '12px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '30px', height: '30px', borderRadius: '8px', background: 'linear-gradient(135deg, #059669, #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', color: '#fff', fontWeight: 700 }}>C</div>
            <span style={{ fontSize: '17px', fontWeight: 700, color: '#111' }}>CaseManager</span>
          </div>
          <div style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
            <a href="#features" style={{ fontSize: '14px', color: '#6b7280', textDecoration: 'none', fontWeight: 500 }}>Features</a>
            <a href="#ai" style={{ fontSize: '14px', color: '#6b7280', textDecoration: 'none', fontWeight: 500 }}>AI</a>
            <a href="#pricing" style={{ fontSize: '14px', color: '#6b7280', textDecoration: 'none', fontWeight: 500 }}>Pricing</a>
            <a href="/login" style={{ fontSize: '14px', color: '#6b7280', textDecoration: 'none', fontWeight: 500 }}>Sign In</a>
            <a href="/login?tab=signup" style={{ padding: '8px 20px', fontSize: '14px', fontWeight: 600, color: '#fff', textDecoration: 'none', borderRadius: '8px', background: 'linear-gradient(135deg, #059669, #047857)' }}>Get Started</a>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', background: 'linear-gradient(160deg, #021a0f 0%, #0c1220 30%, #1a0f2e 70%, #0f172a 100%)', padding: '100px 32px 60px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '5%', left: '10%', width: '500px', height: '500px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(5,150,105,0.1) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '5%', right: '5%', width: '400px', height: '400px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(124,58,237,0.08) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', alignItems: 'center', gap: '60px', width: '100%' }}>
          <div style={{ flex: 1, opacity: visible ? 1 : 0, transform: visible ? 'translateY(0)' : 'translateY(30px)', transition: 'all 0.8s ease-out' }}>
            <div style={{ display: 'inline-block', padding: '5px 14px', borderRadius: '20px', backgroundColor: 'rgba(52,211,153,0.1)', border: '1px solid rgba(52,211,153,0.2)', fontSize: '12px', color: '#34d399', fontWeight: 600, marginBottom: '20px', letterSpacing: '0.5px' }}>OPPORTUNITY HACK 2026</div>
            <h1 style={{ fontSize: '52px', fontWeight: 800, color: '#fff', lineHeight: 1.08, marginBottom: '20px', letterSpacing: '-1.5px' }}>
              Stop typing.<br />
              <span style={{ background: 'linear-gradient(135deg, #34d399, #a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Start helping.</span>
            </h1>
            <p style={{ fontSize: '17px', color: '#94a3b8', lineHeight: 1.7, marginBottom: '32px', maxWidth: '500px' }}>
              Case managers spend 45 min/day on notes, 15 min per intake, and 3 days per quarterly report. Our AI cuts that to minutes. Open-source, $30/month, built for nonprofits with real problems.
            </p>
            <div style={{ display: 'flex', gap: '12px', marginBottom: '48px' }}>
              <a href="/login?tab=signup" style={{ padding: '14px 28px', fontSize: '15px', fontWeight: 600, color: '#fff', textDecoration: 'none', borderRadius: '10px', background: 'linear-gradient(135deg, #059669, #047857)', boxShadow: '0 4px 20px rgba(5,150,105,0.3)' }}>Start Free</a>
              <a href="#features" style={{ padding: '14px 28px', fontSize: '15px', fontWeight: 600, color: '#d1d5db', textDecoration: 'none', borderRadius: '10px', border: '1px solid #334155' }}>See Features</a>
            </div>
            <div style={{ display: 'flex', gap: '40px' }}>
              {[{ v: '4', l: 'AI Features' }, { v: '<$30', l: '/mo Total Cost' }, { v: '30s', l: 'Per AI Intake' }, { v: '9+', l: 'Nonprofits' }].map(s => (
                <div key={s.l}><div style={{ fontSize: '24px', fontWeight: 700, color: '#34d399' }}>{s.v}</div><div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>{s.l}</div></div>
              ))}
            </div>
          </div>
          <div style={{ flex: 1, opacity: visible ? 1 : 0, transform: visible ? 'translateX(0)' : 'translateX(40px)', transition: 'all 1s ease-out 0.3s' }}>
            <div style={{ backgroundColor: '#111827', borderRadius: '16px', border: '1px solid #1f2937', padding: '24px', boxShadow: '0 20px 60px rgba(0,0,0,0.4)' }}>
              <div style={{ display: 'flex', gap: '6px', marginBottom: '16px' }}><div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#ef4444' }} /><div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#eab308' }} /><div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#22c55e' }} /></div>
              <div style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '12px', fontFamily: 'monospace' }}>// AI Intake Extraction</div>
              <div style={{ fontSize: '13px', color: '#34d399', fontFamily: 'monospace', lineHeight: 1.8 }}>
                <div>{'{'}</div>
                <div>&nbsp;&nbsp;<span style={{ color: '#a78bfa' }}>&quot;name&quot;</span>: <span style={{ color: '#fbbf24' }}>&quot;Rosa Elena Mendoza&quot;</span>,</div>
                <div>&nbsp;&nbsp;<span style={{ color: '#a78bfa' }}>&quot;phone&quot;</span>: <span style={{ color: '#fbbf24' }}>&quot;(602) 555-0847&quot;</span>,</div>
                <div>&nbsp;&nbsp;<span style={{ color: '#a78bfa' }}>&quot;language&quot;</span>: <span style={{ color: '#fbbf24' }}>&quot;Spanish&quot;</span>,</div>
                <div>&nbsp;&nbsp;<span style={{ color: '#a78bfa' }}>&quot;household_size&quot;</span>: <span style={{ color: '#34d399' }}>5</span>,</div>
                <div>&nbsp;&nbsp;<span style={{ color: '#a78bfa' }}>&quot;services&quot;</span>: [<span style={{ color: '#fbbf24' }}>&quot;Food&quot;</span>, <span style={{ color: '#fbbf24' }}>&quot;Clothing&quot;</span>, <span style={{ color: '#fbbf24' }}>&quot;Utility&quot;</span>]</div>
                <div>{'}'}</div>
              </div>
              <div style={{ marginTop: '12px', padding: '8px 12px', backgroundColor: 'rgba(52,211,153,0.1)', borderRadius: '8px', fontSize: '12px', color: '#34d399' }}>Extracted from paper form in 2.3 seconds</div>
            </div>
          </div>
        </div>
      </section>

      {/* Nonprofits */}
      <section style={{ padding: '28px 0', backgroundColor: '#f8faf9', borderBottom: '1px solid #e5e7eb' }}>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '20px', flexWrap: 'wrap', padding: '0 32px' }}>
          <span style={{ fontSize: '12px', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 600 }}>Built for</span>
          {['NMTSA', 'Chandler CARE', 'Will2Walk', 'ICM Food Bank', 'Sunshine Acres', 'Lost Our Home', 'Seed Spot'].map(n => (
            <span key={n} style={{ fontSize: '13px', fontWeight: 500, color: '#6b7280' }}>{n}</span>
          ))}
        </div>
      </section>

      {/* Problem */}
      <section style={{ padding: '80px 32px', backgroundColor: '#fff' }}>
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <h2 style={{ fontSize: '36px', fontWeight: 700, letterSpacing: '-0.5px', marginBottom: '12px' }}>The same problem, 9 nonprofits, 7 hackathons</h2>
            <p style={{ fontSize: '16px', color: '#6b7280', maxWidth: '600px', margin: '0 auto' }}>&quot;We need to register clients, record what we do for them, and report on it.&quot; Enterprise tools cost $50-150/user/month. We built the alternative.</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div style={{ padding: '32px', borderRadius: '16px', backgroundColor: '#fef2f2', border: '1px solid #fecaca' }}>
              <div style={{ fontSize: '16px', fontWeight: 700, color: '#991b1b', marginBottom: '16px' }}>The old way</div>
              {['Paper forms typed into Excel — 15 min each', 'Ctrl+F through hundreds of case notes', '3-5 days to compile quarterly reports', 'New staff inherits files with zero context', 'Sticky notes for follow-ups. Clients forgotten.'].map(t => (
                <div key={t} style={{ fontSize: '14px', color: '#991b1b', padding: '7px 0', display: 'flex', gap: '10px' }}><span style={{ fontWeight: 700, fontSize: '16px' }}>✕</span><span>{t}</span></div>
              ))}
            </div>
            <div style={{ padding: '32px', borderRadius: '16px', backgroundColor: '#ecfdf5', border: '1px solid #a7f3d0' }}>
              <div style={{ fontSize: '16px', fontWeight: 700, color: '#065f46', marginBottom: '16px' }}>With CaseManager</div>
              {['AI reads paper forms in 30 seconds', 'Semantic search understands meaning, not keywords', 'One-click reports with charts and demographics', 'AI handoff summaries preserve institutional knowledge', 'Smart follow-ups auto-detected from notes'].map(t => (
                <div key={t} style={{ fontSize: '14px', color: '#065f46', padding: '7px 0', display: 'flex', gap: '10px' }}><span style={{ fontWeight: 700, fontSize: '16px' }}>✓</span><span>{t}</span></div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" style={{ padding: '80px 32px', backgroundColor: '#f8faf9' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <h2 style={{ fontSize: '36px', fontWeight: 700, letterSpacing: '-0.5px', marginBottom: '8px' }}>9 features. Zero fluff.</h2>
            <p style={{ fontSize: '16px', color: '#6b7280' }}>Every feature maps to a real case manager pain point.</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
            {features.map(f => (
              <div key={f.title} style={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '24px', transition: 'transform 0.15s, box-shadow 0.15s' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.06)' }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none' }}>
                <div style={{ display: 'inline-block', padding: '3px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: 600, color: f.tagColor, backgroundColor: f.tagColor + '12', marginBottom: '12px' }}>{f.tag}</div>
                <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '8px', color: '#111' }}>{f.title}</h3>
                <p style={{ fontSize: '13px', color: '#6b7280', lineHeight: 1.6 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Cost */}
      <section id="pricing" style={{ padding: '80px 32px', backgroundColor: '#fff' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: '36px', fontWeight: 700, letterSpacing: '-0.5px', marginBottom: '12px' }}>AI costs less than coffee</h2>
          <p style={{ fontSize: '16px', color: '#6b7280', marginBottom: '40px' }}>Total AI cost for a 50-client nonprofit: $9-36/month.</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px' }}>
            {[
              { f: 'Photo Intake', c: '~$0.03', p: '/scan', color: '#059669' },
              { f: 'Case Summary', c: '~$0.05', p: '/client', color: '#7c3aed' },
              { f: 'Semantic Search', c: '~$0.001', p: '/query', color: '#059669' },
              { f: 'Follow-Ups', c: '~$0.003', p: '/note', color: '#7c3aed' },
            ].map(item => (
              <div key={item.f} style={{ padding: '24px 16px', borderRadius: '12px', border: '1px solid #e5e7eb', backgroundColor: '#fff' }}>
                <div style={{ fontSize: '28px', fontWeight: 700, color: item.color }}>{item.c}</div>
                <div style={{ fontSize: '12px', color: '#9ca3af', marginBottom: '6px' }}>{item.p}</div>
                <div style={{ fontSize: '14px', fontWeight: 600, color: '#1e293b' }}>{item.f}</div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: '32px', padding: '20px', borderRadius: '12px', background: 'linear-gradient(135deg, #ecfdf5, #f5f3ff)', border: '1px solid #a7f3d0' }}>
            <p style={{ fontSize: '15px', color: '#065f46', fontWeight: 500 }}>Compare: Bonterra Apricot charges $50-150/user/month. CaseManager total cost with AI: under $30/month.</p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: '80px 32px', background: 'linear-gradient(160deg, #021a0f, #0c1220, #1a0f2e)', textAlign: 'center' }}>
        <h2 style={{ fontSize: '38px', fontWeight: 700, color: '#fff', marginBottom: '12px', letterSpacing: '-0.5px' }}>Ready to stop drowning in paperwork?</h2>
        <p style={{ fontSize: '16px', color: '#94a3b8', marginBottom: '32px' }}>Open source. Free to deploy. AI-powered from day one.</p>
        <a href="/login?tab=signup" style={{ display: 'inline-block', padding: '16px 40px', fontSize: '16px', fontWeight: 600, color: '#fff', textDecoration: 'none', borderRadius: '12px', background: 'linear-gradient(135deg, #059669, #047857)', boxShadow: '0 4px 20px rgba(5,150,105,0.3)' }}>Get Started Free</a>
        <p style={{ fontSize: '12px', color: '#475569', marginTop: '16px' }}>No credit card needed</p>
      </section>

      <footer style={{ padding: '24px 32px', backgroundColor: '#020a06', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '20px', height: '20px', borderRadius: '4px', background: 'linear-gradient(135deg, #059669, #7c3aed)' }} />
          <span style={{ fontSize: '13px', color: '#475569' }}>CaseManager</span>
        </div>
        <p style={{ fontSize: '12px', color: '#334155' }}>Opportunity Hack 2026 | ohack.dev</p>
      </footer>
    </div>
  )
}
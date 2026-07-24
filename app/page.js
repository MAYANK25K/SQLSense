import Link from 'next/link'
import { Sparkles, Database, BarChart3, Shield, Zap, Code2 } from 'lucide-react'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">

      {/* ── Navbar ─────────────────────────────────── */}
      <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-violet-100">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-semibold text-gray-900">SQLSense</span>
          </div>
          <Link
            href="/login"
            className="px-4 py-2 bg-violet-600 text-white text-sm font-medium rounded-lg hover:bg-violet-700 transition-colors"
          >
            Get Started Free
          </Link>
        </div>
      </nav>

      {/* ── Hero ───────────────────────────────────── */}
      <section className="pt-32 pb-24 px-6">
        <div className="max-w-4xl mx-auto text-center">

          <div className="inline-flex items-center gap-2 px-4 py-2 bg-violet-50 border border-violet-200 rounded-full text-sm text-violet-700 mb-8">
            <Sparkles className="w-3.5 h-3.5" />
            Powered by Gemini AI
          </div>

          <h1 className="text-5xl sm:text-6xl font-semibold text-gray-900 leading-tight mb-6 text-balance">
            Query your database
            <br />
            <span className="text-violet-600">in plain English</span>
          </h1>

          <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-10 leading-relaxed">
            Stop writing SQL by hand. Ask questions naturally, get accurate queries,
            see results as tables or charts — all in seconds.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/login"
              className="w-full sm:w-auto px-8 py-3.5 bg-violet-600 text-white font-medium rounded-xl hover:bg-violet-700 transition-colors text-center shadow-lg shadow-violet-200"
            >
              Start querying for free
            </Link>

            <a
              href="#how-it-works"
              className="w-full sm:w-auto px-8 py-3.5 border border-gray-200 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors text-center"
            >
              See how it works
            </a>
          </div>
        </div>
      </section>

      {/* ── Demo Block ─────────────────────────────── */}
      <section className="pb-24 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-gray-900 rounded-2xl overflow-hidden shadow-2xl border border-gray-800">

            {/* Window chrome */}
            <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-800">
              <div className="w-3 h-3 rounded-full bg-red-500" />
              <div className="w-3 h-3 rounded-full bg-yellow-500" />
              <div className="w-3 h-3 rounded-full bg-green-500" />
              <span className="ml-3 text-gray-500 text-xs font-mono">SQLSense</span>
            </div>

            <div className="p-6">
              {/* User question */}
              <div className="mb-4">
                <div className="inline-flex items-center gap-2 text-violet-400 text-sm mb-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Natural language query</span>
                </div>
                <div className="bg-gray-800 rounded-lg px-4 py-3 text-gray-100 text-sm">
                  Show me top 10 customers by total order value this month who haven&apos;t placed
                  an order in the last 7 days
                </div>
              </div>

              {/* Generated SQL */}
              <div className="mb-4">
                <div className="inline-flex items-center gap-2 text-green-400 text-sm mb-2">
                  <Code2 className="w-3.5 h-3.5" />
                  <span>Generated SQL</span>
                </div>
                <div className="bg-gray-950 rounded-lg p-4 font-mono text-sm overflow-x-auto">
                  <span className="text-blue-400">SELECT</span>
                  <span className="text-gray-300"> c.name, c.email,</span>
                  <br />
                  <span className="text-gray-500">{'       '}</span>
                  <span className="text-yellow-400">SUM</span>
                  <span className="text-gray-300">(o.total_amount) </span>
                  <span className="text-blue-400">AS</span>
                  <span className="text-gray-300"> total_value,</span>
                  <br />
                  <span className="text-gray-500">{'       '}</span>
                  <span className="text-yellow-400">MAX</span>
                  <span className="text-gray-300">(o.created_at) </span>
                  <span className="text-blue-400">AS</span>
                  <span className="text-gray-300"> last_order</span>
                  <br />
                  <span className="text-blue-400">FROM</span>
                  <span className="text-gray-300"> customers c</span>
                  <br />
                  <span className="text-blue-400">JOIN</span>
                  <span className="text-gray-300"> orders o </span>
                  <span className="text-blue-400">ON</span>
                  <span className="text-gray-300"> c.id = o.customer_id</span>
                  <br />
                  <span className="text-blue-400">WHERE</span>
                  <span className="text-gray-300"> o.created_at </span>
                  <span className="text-gray-300">&gt;= </span>
                  <span className="text-yellow-400">DATE_TRUNC</span>
                  <span className="text-gray-300">(</span>
                  <span className="text-green-400">&apos;month&apos;</span>
                  <span className="text-gray-300">, </span>
                  <span className="text-yellow-400">NOW</span>
                  <span className="text-gray-300">())</span>
                  <br />
                  <span className="text-blue-400">GROUP BY</span>
                  <span className="text-gray-300"> c.id, c.name, c.email</span>
                  <br />
                  <span className="text-blue-400">HAVING</span>
                  <span className="text-gray-300"> </span>
                  <span className="text-yellow-400">MAX</span>
                  <span className="text-gray-300">(o.created_at) &lt; </span>
                  <span className="text-yellow-400">NOW</span>
                  <span className="text-gray-300">() - </span>
                  <span className="text-green-400">INTERVAL</span>
                  <span className="text-gray-300"> </span>
                  <span className="text-green-400">&apos;7 days&apos;</span>
                  <br />
                  <span className="text-blue-400">ORDER BY</span>
                  <span className="text-gray-300"> total_value </span>
                  <span className="text-blue-400">DESC</span>
                  <br />
                  <span className="text-blue-400">LIMIT</span>
                  <span className="text-gray-300"> 10;</span>
                </div>
              </div>

              {/* Stats bar */}
              <div className="flex items-center gap-4 text-xs text-gray-500">
                <span className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-green-400" />
                  10 rows returned
                </span>
                <span>42ms</span>
                <span>Read-only · Safe to execute</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Features ───────────────────────────────── */}
      <section className="pb-24 px-6 bg-gray-50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16 pt-24">
            <h2 className="text-3xl font-semibold text-gray-900 mb-4">
              Everything you need to query smarter
            </h2>
            <p className="text-gray-500 max-w-xl mx-auto">
              SQLSense reads your actual database schema and generates queries that work with your real data.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: <Database className="w-5 h-5 text-violet-600" />,
                title: 'Schema-aware AI',
                desc: 'Connects to your actual database and reads table structures, relationships, and column types before generating any SQL.',
              },
              {
                icon: <Shield className="w-5 h-5 text-violet-600" />,
                title: 'Read-only by design',
                desc: 'Every query runs in a read-only transaction. No INSERT, UPDATE, DELETE, or DROP — ever. Your data is always safe.',
              },
              {
                icon: <BarChart3 className="w-5 h-5 text-violet-600" />,
                title: 'Auto visualization',
                desc: 'Results automatically appear as tables or charts. Time series? Line chart. Categories? Bar chart. SQLSense figures it out.',
              },
              {
                icon: <Zap className="w-5 h-5 text-violet-600" />,
                title: 'Instant results',
                desc: 'From question to results in under 3 seconds. No loading screens, no waiting. Just answers.',
              },
              {
                icon: <Code2 className="w-5 h-5 text-violet-600" />,
                title: 'Full SQL visibility',
                desc: 'Always see the exact SQL that was generated. Edit it if you want. No black boxes — full transparency.',
              },
              {
                icon: <Sparkles className="w-5 h-5 text-violet-600" />,
                title: 'Query history',
                desc: 'Every query is saved. Search your history, save useful queries as reports, and re-run with one click.',
              },
            ].map((feature) => (
              <div key={feature.title} className="bg-white p-6 rounded-xl border border-gray-100">
                <div className="w-10 h-10 bg-violet-50 rounded-lg flex items-center justify-center mb-4">
                  {feature.icon}
                </div>
                <h3 className="font-medium text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ───────────────────────────── */}
      <section id="how-it-works" className="py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-semibold text-gray-900 mb-4">
              Up and running in 60 seconds
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Connect your database',
                desc: 'Add your PostgreSQL connection details. SQLSense reads your schema — no manual setup.',
              },
              {
                step: '02',
                title: 'Ask your question',
                desc: 'Type what you want to know. Plain English. No SQL knowledge required.',
              },
              {
                step: '03',
                title: 'Get SQL + results',
                desc: 'AI writes the query, executes it safely, and shows results as a table or chart.',
              },
            ].map((item) => (
              <div key={item.step} className="relative">
                <div className="text-5xl font-bold text-violet-100 mb-4 font-mono">
                  {item.step}
                </div>
                <h3 className="font-medium text-gray-900 mb-2">{item.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ────────────────────────────────────── */}
      <section className="pb-24 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <div className="bg-violet-600 rounded-2xl p-12">
            <h2 className="text-3xl font-semibold text-white mb-4">
              Ready to stop writing SQL?
            </h2>
            <p className="text-violet-200 mb-8">
              Free to use. Connect your database in 60 seconds.
            </p>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-white text-violet-700 font-medium rounded-xl hover:bg-violet-50 transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              Get started free
            </Link>
          </div>
        </div>
      </section>

      {/* ── Footer ─────────────────────────────────── */}
      <footer className="border-t border-gray-100 py-8 px-6">
        <div className="max-w-6xl mx-auto flex items-center justify-between text-sm text-gray-400">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-violet-600 rounded flex items-center justify-center">
              <Sparkles className="w-2.5 h-2.5 text-white" />
            </div>
            <span>SQLSense</span>
          </div>
          <span>Built with Next.js + Gemini AI</span>
        </div>
      </footer>

    </div>
  )
}
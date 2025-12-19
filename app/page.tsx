'use client'

import { useState, useCallback } from 'react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  AlertCircle,
  Loader2,
  Download,
  RotateCw,
  DollarSign,
  TrendingUp,
  Zap,
  Database,
  Users,
} from 'lucide-react'

// Agent IDs
const CREDIT_ESTIMATION_AGENT_ID = '6945430fd9c1eef9bdbd3d5a'

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

interface ArchitectureRecommendation {
  agent_count: number
  agent_types: string[]
  kb_count: number
  kb_purposes: string[]
  tools_needed: string[]
  estimated_sessions_per_day: number
  avg_tokens_per_request: number
  architectural_reasoning: string
}

interface ComponentCosts {
  agents: number
  knowledge_bases: number
  tools: number
  sessions: number
  retrievals: number
}

interface TokenCosts {
  input_tokens: number
  output_tokens: number
  total_token_cost: number
}

interface CostBreakdownItem {
  category: string
  amount: number
}

interface Pricing {
  component_costs: ComponentCosts
  token_costs: TokenCosts
  daily_estimate: number
  monthly_estimate: number
  per_query_cost: number
  cost_breakdown_by_category: CostBreakdownItem[]
  total_monthly_cost: number
}

interface EstimationResult {
  architecture_recommendation: ArchitectureRecommendation
  pricing: Pricing
}

interface AgentResponse {
  status: 'success' | 'error'
  result: EstimationResult
  metadata: {
    agent_name: string
    timestamp: string
  }
}

interface APIResponse {
  success: boolean
  response: AgentResponse
  error?: string
}

// ============================================================================
// SAMPLE DATA
// ============================================================================

const SAMPLE_DATA: EstimationResult = {
  architecture_recommendation: {
    agent_count: 3,
    agent_types: [
      'Manager Agent (Orchestrator)',
      'Zendesk Ticket Agent',
      'Documentation QA Agent',
    ],
    kb_count: 1,
    kb_purposes: [
      'Help documentation retrieval for question answering (RAG-enabled)',
    ],
    tools_needed: [
      'Zendesk API integration (for ticket creation)',
      'Email API/service (e.g., SendGrid)',
    ],
    estimated_sessions_per_day: 200,
    avg_tokens_per_request: 500,
    architectural_reasoning:
      'A manager-subagent pattern is optimal. The Manager Agent orchestrates requests, directing queries to specialized subagents for support and ticket creation.',
  },
  pricing: {
    component_costs: {
      agents: 30,
      knowledge_bases: 5,
      tools: 2,
      sessions: 150,
      retrievals: 0,
    },
    token_costs: {
      input_tokens: 60,
      output_tokens: 120,
      total_token_cost: 180,
    },
    daily_estimate: 11.8,
    monthly_estimate: 354,
    per_query_cost: 0.059,
    cost_breakdown_by_category: [
      { category: 'Agents (per session)', amount: 30 },
      { category: 'Knowledge Bases (monthly)', amount: 5 },
      { category: 'Tools/Integrations (monthly)', amount: 2 },
      { category: 'Base Sessions (per session)', amount: 150 },
      { category: 'Token Usage (monthly estimate)', amount: 180 },
    ],
    total_monthly_cost: 354,
  },
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

const formatCurrency = (value: number): string => {
  return `$${value.toFixed(2)}`
}

const formatLargeCurrency = (value: number): string => {
  if (value >= 1000) {
    return `$${(value / 1000).toFixed(1)}k`
  }
  return `$${value.toFixed(2)}`
}

// ============================================================================
// COMPONENT DEFINITIONS
// ============================================================================

function ArchitectureDiagram({
  data,
}: {
  data: ArchitectureRecommendation
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5 text-blue-500" />
          Architecture Overview
        </CardTitle>
        <CardDescription>Recommended system design</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
          <div className="space-y-3">
            <div>
              <h4 className="font-semibold text-slate-900">Agents</h4>
              <p className="text-sm text-slate-600 mt-1">
                {data.agent_count} agents required
              </p>
              <div className="flex flex-wrap gap-2 mt-2">
                {data.agent_types.map((type, idx) => (
                  <Badge key={idx} variant="outline">
                    {type}
                  </Badge>
                ))}
              </div>
            </div>

            <Separator className="my-2" />

            <div>
              <h4 className="font-semibold text-slate-900">
                Knowledge Bases
              </h4>
              <p className="text-sm text-slate-600 mt-1">
                {data.kb_count} knowledge base{data.kb_count !== 1 ? 's' : ''}{' '}
                needed
              </p>
              <ul className="text-sm text-slate-600 mt-2 space-y-1">
                {data.kb_purposes.map((purpose, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-blue-500 mt-1">•</span>
                    <span>{purpose}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Separator className="my-2" />

            <div>
              <h4 className="font-semibold text-slate-900">
                Tools & Integrations
              </h4>
              <ul className="text-sm text-slate-600 mt-2 space-y-1">
                {data.tools_needed.map((tool, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-blue-500 mt-1">•</span>
                    <span>{tool}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Separator className="my-2" />

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wide">
                  Sessions/Day
                </p>
                <p className="text-lg font-semibold text-slate-900 mt-1">
                  {data.estimated_sessions_per_day}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wide">
                  Avg Tokens
                </p>
                <p className="text-lg font-semibold text-slate-900 mt-1">
                  {data.avg_tokens_per_request}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <p className="text-xs font-semibold text-blue-900 uppercase tracking-wide mb-2">
            Architectural Reasoning
          </p>
          <p className="text-sm text-blue-900 leading-relaxed">
            {data.architectural_reasoning}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}

function ComponentBreakdownTable({
  data,
}: {
  data: ComponentCosts
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="h-5 w-5 text-blue-500" />
          Component Costs
        </CardTitle>
        <CardDescription>Monthly cost breakdown by component</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Component</TableHead>
                <TableHead className="text-right">Monthly Cost</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="font-medium">Agents</TableCell>
                <TableCell className="text-right font-mono text-slate-900">
                  {formatCurrency(data.agents)}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-medium">Knowledge Bases</TableCell>
                <TableCell className="text-right font-mono text-slate-900">
                  {formatCurrency(data.knowledge_bases)}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-medium">
                  Tools & Integrations
                </TableCell>
                <TableCell className="text-right font-mono text-slate-900">
                  {formatCurrency(data.tools)}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-medium">Sessions</TableCell>
                <TableCell className="text-right font-mono text-slate-900">
                  {formatCurrency(data.sessions)}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-medium">Retrievals</TableCell>
                <TableCell className="text-right font-mono text-slate-900">
                  {formatCurrency(data.retrievals)}
                </TableCell>
              </TableRow>
              <TableRow className="bg-blue-50 border-t-2">
                <TableCell className="font-bold">Subtotal</TableCell>
                <TableCell className="text-right font-bold font-mono text-blue-600">
                  {formatCurrency(
                    data.agents +
                      data.knowledge_bases +
                      data.tools +
                      data.sessions +
                      data.retrievals
                  )}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}

function TokenCostCard({ data }: { data: TokenCosts }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="h-5 w-5 text-blue-500" />
          Token Costs
        </CardTitle>
        <CardDescription>Input and output token pricing</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <p className="text-xs font-semibold text-blue-900 uppercase tracking-wide">
                Input Tokens
              </p>
              <p className="text-2xl font-bold text-blue-600 mt-2 font-mono">
                {formatCurrency(data.input_tokens)}
              </p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
              <p className="text-xs font-semibold text-purple-900 uppercase tracking-wide">
                Output Tokens
              </p>
              <p className="text-2xl font-bold text-purple-600 mt-2 font-mono">
                {formatCurrency(data.output_tokens)}
              </p>
            </div>
          </div>

          <div className="bg-slate-900 text-white p-4 rounded-lg">
            <p className="text-xs font-semibold uppercase tracking-wide">
              Total Token Cost (Monthly)
            </p>
            <p className="text-3xl font-bold mt-2 font-mono">
              {formatCurrency(data.total_token_cost)}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function TotalEstimateCard({ data }: { data: Pricing }) {
  return (
    <Card className="border-2 border-blue-500 bg-gradient-to-br from-blue-50 to-slate-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DollarSign className="h-6 w-6 text-blue-600" />
          Total Monthly Estimate
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <p className="text-xs text-slate-600 uppercase tracking-wide font-semibold mb-2">
            Total Monthly Cost
          </p>
          <p className="text-5xl font-bold text-blue-600 font-mono">
            {formatLargeCurrency(data.total_monthly_cost)}
          </p>
        </div>

        <Separator className="bg-blue-200" />

        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-slate-600 uppercase tracking-wide font-semibold mb-2">
              Daily Estimate
            </p>
            <p className="text-2xl font-bold text-slate-900 font-mono">
              {formatCurrency(data.daily_estimate)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-600 uppercase tracking-wide font-semibold mb-2">
              Cost per Query
            </p>
            <p className="text-2xl font-bold text-slate-900 font-mono">
              {formatCurrency(data.per_query_cost)}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function CostBreakdownAccordion({
  data,
}: {
  data: CostBreakdownItem[]
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-blue-500" />
          Detailed Cost Breakdown
        </CardTitle>
        <CardDescription>
          Expand each section to see detailed cost analysis
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Accordion type="single" collapsible className="w-full">
          {data.map((item, idx) => (
            <AccordionItem key={idx} value={`item-${idx}`}>
              <AccordionTrigger className="hover:text-blue-600">
                <div className="flex items-center justify-between w-full pr-4">
                  <span>{item.category}</span>
                  <span className="font-mono font-semibold text-slate-900">
                    {formatCurrency(item.amount)}
                  </span>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="pl-4 pt-2 space-y-2 text-sm text-slate-600">
                  <p>
                    This cost component is included in your monthly estimate
                    above. The amount shown reflects the pricing for this
                    specific service or resource within the Lyzr platform.
                  </p>
                  <p className="font-mono text-slate-900">
                    Monthly: {formatCurrency(item.amount)}
                  </p>
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </CardContent>
    </Card>
  )
}

function InputPanel({
  problemStatement,
  setProblemStatement,
  sessionsPerDay,
  setSessionsPerDay,
  queriesPerSession,
  setQueriesPerSession,
  inputTokens,
  setInputTokens,
  outputTokens,
  setOutputTokens,
  onCalculate,
  onReset,
  loading,
  error,
}: {
  problemStatement: string
  setProblemStatement: (value: string) => void
  sessionsPerDay: number
  setSessionsPerDay: (value: number) => void
  queriesPerSession: number
  setQueriesPerSession: (value: number) => void
  inputTokens: number
  setInputTokens: (value: number) => void
  outputTokens: number
  setOutputTokens: (value: number) => void
  onCalculate: () => void
  onReset: () => void
  loading: boolean
  error: string | null
}) {
  const charCount = problemStatement.length
  const maxChars = 2000

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Problem Statement</CardTitle>
          <CardDescription>
            Describe what you want to build
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Textarea
            placeholder="e.g., I want to build a customer support chatbot that answers from our help docs and creates tickets in Zendesk..."
            value={problemStatement}
            onChange={(e) => setProblemStatement(e.target.value.slice(0, maxChars))}
            rows={6}
            className="resize-none"
          />
          <div className="flex justify-between items-center text-xs text-slate-500">
            <span>{charCount} / {maxChars} characters</span>
            <div className="w-32 h-1.5 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500 transition-all"
                style={{ width: `${(charCount / maxChars) * 100}%` }}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Usage Estimates</CardTitle>
          <CardDescription>
            Expected platform usage metrics
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="sessions" className="text-xs">
                Expected Sessions/Day
              </Label>
              <Input
                id="sessions"
                type="number"
                min="1"
                value={sessionsPerDay}
                onChange={(e) => setSessionsPerDay(parseInt(e.target.value) || 0)}
                className="font-mono"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="queries" className="text-xs">
                Queries per Session
              </Label>
              <Input
                id="queries"
                type="number"
                min="1"
                value={queriesPerSession}
                onChange={(e) => setQueriesPerSession(parseInt(e.target.value) || 0)}
                className="font-mono"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="input-tokens" className="text-xs">
                Avg Input Tokens
              </Label>
              <Input
                id="input-tokens"
                type="number"
                min="1"
                value={inputTokens}
                onChange={(e) => setInputTokens(parseInt(e.target.value) || 0)}
                className="font-mono"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="output-tokens" className="text-xs">
                Avg Output Tokens
              </Label>
              <Input
                id="output-tokens"
                type="number"
                min="1"
                value={outputTokens}
                onChange={(e) => setOutputTokens(parseInt(e.target.value) || 0)}
                className="font-mono"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex gap-2">
          <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-red-900">Error</p>
            <p className="text-sm text-red-800">{error}</p>
          </div>
        </div>
      )}

      <div className="space-y-2">
        <Button
          onClick={onCalculate}
          disabled={loading || !problemStatement.trim()}
          className="w-full bg-blue-600 hover:bg-blue-700 h-10"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Calculating...
            </>
          ) : (
            'Calculate Credits'
          )}
        </Button>

        <div className="flex gap-2">
          <Button
            onClick={onReset}
            variant="outline"
            className="flex-1 h-10"
            disabled={loading}
          >
            <RotateCw className="h-4 w-4 mr-2" />
            Reset
          </Button>
          <Button
            variant="outline"
            className="flex-1 h-10"
            disabled={loading}
          >
            <Download className="h-4 w-4 mr-2" />
            Export PDF
          </Button>
        </div>
      </div>
    </div>
  )
}

function ResultsPanel({
  data,
  loading,
}: {
  data: EstimationResult | null
  loading: boolean
}) {
  if (!data) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <DollarSign className="h-12 w-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500">
            Results will appear here after calculation
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <ArchitectureDiagram data={data.architecture_recommendation} />
      <ComponentBreakdownTable data={data.pricing.component_costs} />
      <TokenCostCard data={data.pricing.token_costs} />
      <TotalEstimateCard data={data.pricing} />
      <CostBreakdownAccordion data={data.pricing.cost_breakdown_by_category} />
    </div>
  )
}

// ============================================================================
// MAIN PAGE COMPONENT
// ============================================================================

export default function CreditCalculatorPage() {
  // Input state
  const [problemStatement, setProblemStatement] = useState(
    'I want to build a customer support chatbot that answers from our help docs and creates tickets in Zendesk'
  )
  const [sessionsPerDay, setSessionsPerDay] = useState(200)
  const [queriesPerSession, setQueriesPerSession] = useState(5)
  const [inputTokens, setInputTokens] = useState(500)
  const [outputTokens, setOutputTokens] = useState(1000)

  // Result state
  const [result, setResult] = useState<EstimationResult | null>(SAMPLE_DATA)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Calculate handler
  const handleCalculate = useCallback(async () => {
    if (!problemStatement.trim()) {
      setError('Please enter a problem statement')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const message = `
Please analyze and calculate the costs for this problem statement:

Problem: ${problemStatement}

Usage Parameters:
- Expected sessions per day: ${sessionsPerDay}
- Queries per session: ${queriesPerSession}
- Average input tokens per request: ${inputTokens}
- Average output tokens per request: ${outputTokens}

Please provide:
1. Architecture recommendation (agents, knowledge bases, tools needed)
2. Detailed cost breakdown for all components
3. Token cost analysis
4. Daily and monthly estimates
5. Cost per query metric
`

      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agent_id: CREDIT_ESTIMATION_AGENT_ID,
          message: message,
        }),
      })

      const data: APIResponse = await response.json()

      if (data.success && data.response?.result) {
        setResult(data.response.result)
      } else {
        setError(
          data.error || 'Failed to calculate credits. Please try again.'
        )
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'An unexpected error occurred'
      )
    } finally {
      setLoading(false)
    }
  }, [problemStatement, sessionsPerDay, queriesPerSession, inputTokens, outputTokens])

  const handleReset = () => {
    setProblemStatement('')
    setSessionsPerDay(100)
    setQueriesPerSession(5)
    setInputTokens(500)
    setOutputTokens(1000)
    setResult(null)
    setError(null)
  }

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
              <DollarSign className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Lyzr Credit Calculator
              </h1>
              <p className="text-sm text-slate-500">
                Estimate costs for your AI agent architecture
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left Panel (40%) */}
          <div className="lg:col-span-2">
            <InputPanel
              problemStatement={problemStatement}
              setProblemStatement={setProblemStatement}
              sessionsPerDay={sessionsPerDay}
              setSessionsPerDay={setSessionsPerDay}
              queriesPerSession={queriesPerSession}
              setQueriesPerSession={setQueriesPerSession}
              inputTokens={inputTokens}
              setInputTokens={setInputTokens}
              outputTokens={outputTokens}
              setOutputTokens={setOutputTokens}
              onCalculate={handleCalculate}
              onReset={handleReset}
              loading={loading}
              error={error}
            />
          </div>

          {/* Right Panel (60%) */}
          <div className="lg:col-span-3">
            {loading ? (
              <div className="flex items-center justify-center h-96">
                <div className="text-center">
                  <Loader2 className="h-12 w-12 text-blue-500 animate-spin mx-auto mb-3" />
                  <p className="text-slate-600 font-medium">
                    Calculating architecture and costs...
                  </p>
                </div>
              </div>
            ) : (
              <ResultsPanel data={result} loading={loading} />
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <p className="text-sm text-slate-600 text-center">
            Powered by Lyzr AI. Estimates based on current pricing. Actual costs
            may vary.
          </p>
        </div>
      </footer>
    </main>
  )
}

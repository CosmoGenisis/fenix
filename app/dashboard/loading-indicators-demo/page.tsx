'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { LoadingIndicator } from '@/components/ui/loading-indicator'
import { LoadingBadge } from '@/components/ui/loading-badge'
import { LoadingProfileHeader } from '@/components/features/loading-profile-header'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function LoadingIndicatorsDemo() {
  const [activeDemo, setActiveDemo] = useState<string | null>(null)
  const [profileLoading, setProfileLoading] = useState(false)

  const handleProfileNext = async () => {
    setProfileLoading(true)
    // Simulate action
    await new Promise((resolve) => setTimeout(resolve, 2000))
    setProfileLoading(false)
  }

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-2"
      >
        <h1 className="text-4xl font-bold text-slate-900">Loading Indicators Demo</h1>
        <p className="text-slate-500">
          Beautiful animated loading states for your Personal Finance Manager
        </p>
      </motion.div>

      {/* 1. Loading Badge */}
      <Card>
        <CardHeader>
          <CardTitle>Loading Badge (Inline)</CardTitle>
          <CardDescription>Perfect for replacing &quot;Rendering&quot; text indicators</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium text-slate-600 mb-3">Spinner Variant (Clickable)</p>
              <div className="flex items-center gap-4">
                <LoadingBadge
                  isLoading={true}
                  variant="spinner"
                  onClick={() => setActiveDemo('spinner')}
                />
                {activeDemo === 'spinner' && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-xs text-slate-500"
                  >
                    ✓ Clicked!
                  </motion.span>
                )}
              </div>
            </div>

            <div>
              <p className="text-sm font-medium text-slate-600 mb-3">Dots Variant</p>
              <LoadingBadge isLoading={true} variant="dots" />
            </div>

            <div>
              <p className="text-sm font-medium text-slate-600 mb-3">Pulse Variant</p>
              <LoadingBadge isLoading={true} variant="pulse" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 2. Loading Indicators */}
      <Card>
        <CardHeader>
          <CardTitle>Loading Indicators (Standalone)</CardTitle>
          <CardDescription>Various animation styles with optional text and navigation</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium text-slate-600 mb-3">Spinner (Medium)</p>
              <LoadingIndicator isLoading={true} variant="spinner" size="md" text="Processing..." />
            </div>

            <div>
              <p className="text-sm font-medium text-slate-600 mb-3">Dots (Small)</p>
              <LoadingIndicator isLoading={true} variant="dots" size="sm" text="Syncing" />
            </div>

            <div>
              <p className="text-sm font-medium text-slate-600 mb-3">Bars (Large)</p>
              <LoadingIndicator isLoading={true} variant="bars" size="lg" text="Loading data" />
            </div>

            <div>
              <p className="text-sm font-medium text-slate-600 mb-3">With Next Button</p>
              <LoadingIndicator
                isLoading={true}
                variant="pulse"
                size="md"
                text="Ready to proceed"
                showNextButton={true}
                onNext={() => window.location.href = '/dashboard'}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 3. Loading Profile Header */}
      <Card>
        <CardHeader>
          <CardTitle>Loading Profile Header</CardTitle>
          <CardDescription>
            {profileLoading ? 'Processing navigation...' : 'Click next to navigate'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <LoadingProfileHeader
            name="Abdul Quadir"
            email="abdul390@gmail.com"
            avatarUrl="https://api.dicebear.com/7.x/avataaars/svg?seed=Abdul"
            isLoading={profileLoading}
            onNext={handleProfileNext}
            showNavigation={true}
            loadingVariant="spinner"
          />
        </CardContent>
      </Card>

      {/* 4. Size Comparison */}
      <Card>
        <CardHeader>
          <CardTitle>Size Variants</CardTitle>
          <CardDescription>All loading indicators come in three sizes</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-8">
            <div className="flex flex-col items-center gap-2">
              <LoadingIndicator isLoading={true} variant="spinner" size="sm" />
              <span className="text-xs text-slate-500">Small</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <LoadingIndicator isLoading={true} variant="spinner" size="md" />
              <span className="text-xs text-slate-500">Medium</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <LoadingIndicator isLoading={true} variant="spinner" size="lg" />
              <span className="text-xs text-slate-500">Large</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 5. Animation Comparison */}
      <Card>
        <CardHeader>
          <CardTitle>Animation Styles Comparison</CardTitle>
          <CardDescription>Choose the animation that best fits your use case</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-8">
            <div className="flex flex-col items-center gap-4">
              <LoadingIndicator isLoading={true} variant="spinner" size="lg" />
              <span className="text-sm font-medium text-slate-600">Spinner</span>
              <p className="text-xs text-slate-500 text-center">Classic rotating loader</p>
            </div>
            <div className="flex flex-col items-center gap-4">
              <LoadingIndicator isLoading={true} variant="dots" size="lg" />
              <span className="text-sm font-medium text-slate-600">Dots</span>
              <p className="text-xs text-slate-500 text-center">Bouncing dots animation</p>
            </div>
            <div className="flex flex-col items-center gap-4">
              <LoadingIndicator isLoading={true} variant="bars" size="lg" />
              <span className="text-sm font-medium text-slate-600">Bars</span>
              <p className="text-xs text-slate-500 text-center">Rising bars animation</p>
            </div>
            <div className="flex flex-col items-center gap-4">
              <LoadingIndicator isLoading={true} variant="pulse" size="lg" />
              <span className="text-sm font-medium text-slate-600">Pulse</span>
              <p className="text-xs text-slate-500 text-center">Pulsing dot animation</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 6. Usage Guide */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Start Guide</CardTitle>
          <CardDescription>How to use these components in your app</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div>
              <p className="font-mono text-sm bg-slate-50 p-3 rounded border border-slate-200">
                {`import { LoadingIndicator } from '@/components/ui/loading-indicator'`}
              </p>
            </div>

            <div>
              <p className="text-sm font-medium text-slate-600 mb-2">Basic Usage:</p>
              <p className="font-mono text-xs bg-slate-50 p-3 rounded border border-slate-200 whitespace-pre-wrap">
                {`<LoadingIndicator
  isLoading={isLoading}
  variant="spinner"
  size="md"
  text="Processing..."
/>`}
              </p>
            </div>

            <div>
              <p className="text-sm font-medium text-slate-600 mb-2">With Navigation:</p>
              <p className="font-mono text-xs bg-slate-50 p-3 rounded border border-slate-200 whitespace-pre-wrap">
                {`<LoadingBadge
  isLoading={isLoading}
  variant="spinner"
  onClick={handleNext}
/>`}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

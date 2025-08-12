"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Upload, Download, MapPin, Search, Mail, Database } from "lucide-react"
import { RestaurantProcessor } from "@/components/restaurant-processor"
import { CompetitorFinder } from "@/components/competitor-finder"
import { RankingAnalyzer } from "@/components/ranking-analyzer"
import { EmailGenerator } from "@/components/email-generator"

export default function RestaurantAutomation() {
  const [activeTab, setActiveTab] = useState("overview")
  const [processingStatus, setProcessingStatus] = useState<{
    step: string
    progress: number
    isProcessing: boolean
  }>({
    step: "Ready to start",
    progress: 0,
    isProcessing: false,
  })

  const handleStartAutomation = async () => {
    setProcessingStatus({ step: "Starting automation...", progress: 10, isProcessing: true })

    // Simulate processing steps
    const steps = [
      { step: "Loading restaurant data...", progress: 20 },
      { step: "Inferring cuisines...", progress: 40 },
      { step: "Finding competitors via OSM...", progress: 60 },
      { step: "Analyzing rankings...", progress: 80 },
      { step: "Generating email templates...", progress: 90 },
      { step: "Exporting results...", progress: 100 },
    ]

    for (const stepData of steps) {
      await new Promise((resolve) => setTimeout(resolve, 1500))
      setProcessingStatus({ ...stepData, isProcessing: true })
    }

    setTimeout(() => {
      setProcessingStatus({ step: "Automation complete!", progress: 100, isProcessing: false })
    }, 1000)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Restaurant Ranking Intelligence Automation</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Automated system to analyze restaurant rankings, find competitors, and generate personalized outreach emails
            using OSM data and local search results.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-4 text-center">
              <Database className="h-8 w-8 mx-auto mb-2 text-blue-600" />
              <div className="text-2xl font-bold">12</div>
              <div className="text-sm text-gray-600">Sample Restaurants</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <MapPin className="h-8 w-8 mx-auto mb-2 text-green-600" />
              <div className="text-2xl font-bold">OSM</div>
              <div className="text-sm text-gray-600">Free Geo Data</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <Search className="h-8 w-8 mx-auto mb-2 text-purple-600" />
              <div className="text-2xl font-bold">3.5km</div>
              <div className="text-sm text-gray-600">Competitor Radius</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <Mail className="h-8 w-8 mx-auto mb-2 text-orange-600" />
              <div className="text-2xl font-bold">3</div>
              <div className="text-sm text-gray-600">Email Templates</div>
            </CardContent>
          </Card>
        </div>

        {processingStatus.isProcessing && (
          <Alert className="mb-6">
            <AlertDescription>
              <div className="flex items-center justify-between">
                <span>{processingStatus.step}</span>
                <Badge variant="secondary">{processingStatus.progress}%</Badge>
              </div>
              <Progress value={processingStatus.progress} className="mt-2" />
            </AlertDescription>
          </Alert>
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="processor">Data Processing</TabsTrigger>
            <TabsTrigger value="competitors">Competitors</TabsTrigger>
            <TabsTrigger value="rankings">Rankings</TabsTrigger>
            <TabsTrigger value="emails">Email Templates</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <Card>
              <CardHeader>
                <CardTitle>Automation Overview</CardTitle>
                <CardDescription>
                  Complete workflow for restaurant ranking intelligence and outreach automation
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-lg font-semibold mb-3">Key Features</h3>
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-center gap-2">
                        <Badge variant="outline" className="w-2 h-2 p-0 rounded-full bg-green-500" />
                        Cuisine inference using OSM tags + dish tokens
                      </li>
                      <li className="flex items-center gap-2">
                        <Badge variant="outline" className="w-2 h-2 p-0 rounded-full bg-blue-500" />
                        Similar competitor detection within 3.5km radius
                      </li>
                      <li className="flex items-center gap-2">
                        <Badge variant="outline" className="w-2 h-2 p-0 rounded-full bg-purple-500" />
                        Google local search ranking analysis
                      </li>
                      <li className="flex items-center gap-2">
                        <Badge variant="outline" className="w-2 h-2 p-0 rounded-full bg-orange-500" />
                        Rank-based email template selection
                      </li>
                      <li className="flex items-center gap-2">
                        <Badge variant="outline" className="w-2 h-2 p-0 rounded-full bg-red-500" />
                        CSV output with mail-merge payload
                      </li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold mb-3">Constraints Met</h3>
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-center gap-2">
                        <Badge variant="outline" className="w-2 h-2 p-0 rounded-full bg-green-500" />
                        No paid APIs - OSM Overpass/Nominatim only
                      </li>
                      <li className="flex items-center gap-2">
                        <Badge variant="outline" className="w-2 h-2 p-0 rounded-full bg-blue-500" />
                        Respectful pacing with caching/throttling
                      </li>
                      <li className="flex items-center gap-2">
                        <Badge variant="outline" className="w-2 h-2 p-0 rounded-full bg-purple-500" />
                        Handles messy data gracefully
                      </li>
                      <li className="flex items-center gap-2">
                        <Badge variant="outline" className="w-2 h-2 p-0 rounded-full bg-orange-500" />
                        Make.com compatible architecture
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <Button onClick={handleStartAutomation} disabled={processingStatus.isProcessing}>
                    <Upload className="h-4 w-4 mr-2" />
                    Start Full Automation
                  </Button>
                  <Button variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    Download Sample Data
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="processor">
            <RestaurantProcessor />
          </TabsContent>

          <TabsContent value="competitors">
            <CompetitorFinder />
          </TabsContent>

          <TabsContent value="rankings">
            <RankingAnalyzer />
          </TabsContent>

          <TabsContent value="emails">
            <EmailGenerator />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

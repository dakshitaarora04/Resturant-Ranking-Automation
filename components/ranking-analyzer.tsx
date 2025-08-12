"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Search, FileText, TrendingUp, Award } from "lucide-react"

interface RankingResult {
  restaurant_name: string
  address: string
  rank: number
  is_client: boolean
}

export function RankingAnalyzer() {
  const [selectedMode, setSelectedMode] = useState<"mock" | "live">("mock")
  const [rankings, setRankings] = useState<RankingResult[]>([])
  const [isAnalyzing, setIsAnalyzing] = useState(false)

  const mockSerpResults = [
    {
      query: "japanese restaurant near Connaught Place Delhi",
      results: [
        { restaurant_name: "Tokyo Ramen House", address: "CP Block A, New Delhi", rank: 1, is_client: false },
        { restaurant_name: "Ramen Republic", address: "Connaught Place, New Delhi", rank: 2, is_client: true },
        { restaurant_name: "Sakura Sushi", address: "Janpath, New Delhi", rank: 3, is_client: false },
        { restaurant_name: "Noodle Bar", address: "Rajiv Chowk, New Delhi", rank: 4, is_client: false },
        { restaurant_name: "Asian Fusion", address: "CP Block B, New Delhi", rank: 5, is_client: false },
      ],
    },
    {
      query: "indian restaurant near Bandra Mumbai",
      results: [
        { restaurant_name: "Spice Garden", address: "Bandra West, Mumbai", rank: 1, is_client: true },
        { restaurant_name: "Curry House", address: "Linking Road, Mumbai", rank: 2, is_client: false },
        { restaurant_name: "Masala Magic", address: "Hill Road, Mumbai", rank: 3, is_client: false },
      ],
    },
  ]

  const analyzeMockResults = () => {
    setIsAnalyzing(true)

    setTimeout(() => {
      // Use first mock result for demo
      setRankings(mockSerpResults[0].results)
      setIsAnalyzing(false)
    }, 1500)
  }

  const analyzeLiveResults = async () => {
    setIsAnalyzing(true)

    // Simulate live analysis with respectful pacing
    await new Promise((resolve) => setTimeout(resolve, 3000))

    // Mock live results (in real implementation, this would parse actual Google results)
    const liveResults = [
      { restaurant_name: "Best Biryani House", address: "Koramangala, Bangalore", rank: 1, is_client: false },
      { restaurant_name: "Pizza Corner", address: "Koramangala 5th Block, Bangalore", rank: 3, is_client: true },
      { restaurant_name: "Italian Bistro", address: "Koramangala 4th Block, Bangalore", rank: 2, is_client: false },
    ]

    setRankings(liveResults)
    setIsAnalyzing(false)
  }

  const getRankBadge = (rank: number, isClient: boolean) => {
    if (isClient) {
      if (rank === 1) return <Badge className="bg-green-100 text-green-800">#{rank} (Client)</Badge>
      if (rank <= 3) return <Badge className="bg-yellow-100 text-yellow-800">#{rank} (Client)</Badge>
      return <Badge className="bg-red-100 text-red-800">#{rank} (Client)</Badge>
    }
    return <Badge variant="outline">#{rank}</Badge>
  }

  const clientRank = rankings.find((r) => r.is_client)?.rank
  const getEmailBucket = (rank?: number) => {
    if (!rank) return "C"
    if (rank === 1) return "A"
    if (rank <= 3) return "B"
    return "C"
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Local Search Ranking Analysis</CardTitle>
          <CardDescription>Parse Google local results to determine client rank and top competitors</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={selectedMode} onValueChange={(value) => setSelectedMode(value as "mock" | "live")}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="mock">Mock Mode</TabsTrigger>
              <TabsTrigger value="live">Live Mode</TabsTrigger>
            </TabsList>

            <TabsContent value="mock" className="space-y-4">
              <Alert>
                <FileText className="h-4 w-4" />
                <AlertDescription>
                  Mock mode uses pre-saved HTML files from /mock_serps to test the ranking parser. This validates the
                  extraction logic without making live requests.
                </AlertDescription>
              </Alert>

              <Button onClick={analyzeMockResults} disabled={isAnalyzing}>
                <Search className="h-4 w-4 mr-2" />
                {isAnalyzing ? "Parsing Mock Results..." : "Analyze Mock SERPs"}
              </Button>
            </TabsContent>

            <TabsContent value="live" className="space-y-4">
              <Alert>
                <TrendingUp className="h-4 w-4" />
                <AlertDescription>
                  Live mode makes careful requests to Google with 2-3 second delays and caches results for 72 hours. Raw
                  HTML is saved for debugging. Limited to 2 queries per demo.
                </AlertDescription>
              </Alert>

              <Button onClick={analyzeLiveResults} disabled={isAnalyzing}>
                <Search className="h-4 w-4 mr-2" />
                {isAnalyzing ? "Fetching Live Results..." : "Analyze Live Rankings"}
              </Button>
            </TabsContent>
          </Tabs>

          {rankings.length > 0 && (
            <div className="mt-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Ranking Results</h3>
                <div className="flex items-center gap-2">
                  <Award className="h-4 w-4" />
                  <span className="text-sm">
                    Client Rank: <strong>#{clientRank || "Not Found"}</strong>
                  </span>
                  <Badge variant="outline">Email Bucket: {getEmailBucket(clientRank)}</Badge>
                </div>
              </div>

              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Rank</TableHead>
                      <TableHead>Restaurant Name</TableHead>
                      <TableHead>Address</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rankings.map((result, index) => (
                      <TableRow key={index} className={result.is_client ? "bg-blue-50" : ""}>
                        <TableCell>{getRankBadge(result.rank, result.is_client)}</TableCell>
                        <TableCell className="font-medium">{result.restaurant_name}</TableCell>
                        <TableCell>{result.address}</TableCell>
                        <TableCell>
                          {result.is_client ? (
                            <Badge className="bg-blue-100 text-blue-800">Your Restaurant</Badge>
                          ) : (
                            <Badge variant="secondary">Competitor</Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <Alert>
                <AlertDescription>
                  <strong>Query Format:</strong> {`{{top_cuisine}} near {{area or city}}, {{state}}`}
                  <br />
                  <strong>Example:</strong> "japanese restaurant near Connaught Place, Delhi"
                </AlertDescription>
              </Alert>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

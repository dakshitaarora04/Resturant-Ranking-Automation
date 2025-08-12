"use client"

import {useState} from "react"
import {Card,CardContent,CardDescription,CardHeader,CardTitle } from "@/components/ui/card"
import {Button} from "@/components/ui/button"
import {Badge} from "@/components/ui/badge"
import {Tabs, TabsContent, TabsList, TabsTrigger} from "@/components/ui/tabs"
import {Alert, AlertDescription} from "@/components/ui/alert"
import {Textare} from "@/components/ui/textarea"
import {Table,TableBody,TableCell,TableHead,TableHeader,TableRow } from "@/components/ui/table"
import { Mail,Download,Copy,Award } from "lucide-react"

interface EmailPayload {
  client_id:string
  client_name:string
  city:string
  area:string
  top_cuisine:string
  client_rank:number | null
  comp_1_name:string
  comp_1_rank:number | null
  comp_2_name:string
  comp_2_rank:number | null
  comp_3_name:string
  comp_3_rank:number | null
  email_bucket: "A" | "B" | "C"
  first_name:string
}

export function EmailGenerator() {
  const [selectedBucket, setSelectedBucket] = useState<"A" | "B" | "C">("A")
  const [emailPayloads, setEmailPayloads] = useState<EmailPayload[]>([])
  const [generatedEmail, setGeneratedEmail] = useState("")

  const emailTemplates = {
    A: {
      subject: "You're #1 for {{top_cuisine}} in {{city}}—here's how to defend it",
      body: `Hi {{first_name}},

You're currently **#1** on Google for **{{top_cuisine}} near {{city}}**. Nice work.

The bad news: {{comp_2_name}} and {{comp_3_name}} are climbing (positions **{{comp_2_rank}}**, **{{comp_3_rank}}**).

I can lock your edge with three low-lift tweaks: reviews velocity, menu schema, and GMB photo cadence.

If I show a 30-day defense plan using your data, worth 10 minutes?

— {{you}}`,
    },
    B: {
      subject: "You're {{client_rank}} for {{top_cuisine}} in {{city}}—easy win to #1",
      body: `Hi {{first_name}},

Today you're **#{{client_rank}}** for **{{top_cuisine}} near {{city}}**.

{{comp_1_name}} sits at **#1**. You're close—your gaps: review cadence and category relevance.

I'll send a 2-week "#1 sprint" based on your page + {{comp_1_name}}. Quick call?

— {{you}}`,
    },
    C: {
      subject: "Stuck at page 1 bottom for {{top_cuisine}}—fixable in 21 days",
      body: `Hi {{first_name}},

You're showing at **#{{client_rank or "off-pack"}}** for **{{top_cuisine}} near {{city}}**; competitors like {{comp_1_name}} ({{comp_1_rank}}) are winning.

I'll execute review bursts, menu schema, and geo-photos to push you into the Local 3-Pack.

Want the custom plan (with your numbers) before we talk?

— {{you}}`,
    },
  }

  const samplePayloads: EmailPayload[] = [
    {
      client_id:"1",
      client_name:"Spice Garden",
      city:"Mumbai",
      area:"Bandra",
      top_cuisine:"indian",
      client_rank:1,
      comp_1_name:"Curry House",
      comp_1_rank:2,
      comp_2_name:"Masala Magic",
      comp_2_rank:3,
      comp_3_name:"Tandoor Express",
      comp_3_rank:4,
      email_bucket:"A",
      first_name:"Priya",
    },
    {
      client_id: "2",
      client_name: "Ramen Republic",
      city: "New Delhi",
      area: "Connaught Place",
      top_cuisine: "japanese",
      client_rank: 2,
      comp_1_name: "Tokyo Ramen House",
      comp_1_rank: 1,
      comp_2_name: "Sakura Sushi",
      comp_2_rank: 3,
      comp_3_name: "Noodle Bar",
      comp_3_rank: 4,
      email_bucket: "B",
      first_name: "Isha",
    },
    {
      client_id: "3",
      client_name: "Pizza Corner",
      city: "Bangalore",
      area: "Koramangala",
      top_cuisine: "italian",
      client_rank: 5,
      comp_1_name: "Italian Bistro",
      comp_1_rank: 1,
      comp_2_name: "Margherita Palace",
      comp_2_rank: 2,
      comp_3_name: "Roma Restaurant",
      comp_3_rank: 3,
      email_bucket: "C",
      first_name: "Raj",
    },
  ]

  const generateEmailPayloads = () => {
    setEmailPayloads(samplePayloads)
  }

  const generateEmail = (payload: EmailPayload) => {
    const template = emailTemplates[payload.email_bucket]
    let email = template.body

    // Replace placeholders
    email = email.replace(/\{\{first_name\}\}/g, payload.first_name)
    email = email.replace(/\{\{client_rank\}\}/g, payload.client_rank?.toString() || "off-pack")
    email = email.replace(/\{\{top_cuisine\}\}/g, payload.top_cuisine)
    email = email.replace(/\{\{city\}\}/g, payload.city)
    email = email.replace(/\{\{comp_1_name\}\}/g, payload.comp_1_name)
    email = email.replace(/\{\{comp_1_rank\}\}/g, payload.comp_1_rank?.toString() || "unknown")
    email = email.replace(/\{\{comp_2_name\}\}/g, payload.comp_2_name)
    email = email.replace(/\{\{comp_2_rank\}\}/g, payload.comp_2_rank?.toString() || "unknown")
    email = email.replace(/\{\{comp_3_name\}\}/g, payload.comp_3_name)
    email = email.replace(/\{\{comp_3_rank\}\}/g, payload.comp_3_rank?.toString() || "unknown")
    email = email.replace(/\{\{you\}\}/g, "Your Marketing Team")

    setGeneratedEmail(email)
  }

  const getBucketBadge = (bucket: "A" | "B" | "C") => {
    const colors = {
      A: "bg-green-100 text-green-800",
      B: "bg-yellow-100 text-yellow-800",
      C: "bg-red-100 text-red-800",
    }
    const labels = {
      A: "Rank #1 - Defend",
      B: "Rank #2-3 - Push",
      C: "Rank #4+ - Climb",
    }
    return <Badge className={colors[bucket]}>{labels[bucket]}</Badge>
  }

  const exportToCSV = () => {
    const headers = [
      "client_id",
      "client_name",
      "city",
      "area",
      "top_cuisine",
      "client_rank",
      "comp_1_name",
      "comp_1_rank",
      "comp_2_name",
      "comp_2_rank",
      "comp_3_name",
      "comp_3_rank",
      "email_bucket",
    ]

    const csvContent = [
      headers.join(","),
      ...emailPayloads.map((payload) =>
        [
          payload.client_id,
          payload.client_name,
          payload.city,
          payload.area,
          payload.top_cuisine,
          payload.client_rank || "",
          payload.comp_1_name,
          payload.comp_1_rank || "",
          payload.comp_2_name,
          payload.comp_2_rank || "",
          payload.comp_3_name,
          payload.comp_3_rank || "",
          payload.email_bucket,
        ].join(","),
      ),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "results_output.csv"
    a.click()
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Email Template Generator</CardTitle>
          <CardDescription>
            Generate personalized outreach emails based on ranking buckets and competitor analysis
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <Button onClick={generateEmailPayloads}>
              <Mail className="h-4 w-4 mr-2" />
              Generate Email Payloads
            </Button>
            {emailPayloads.length > 0 && (
              <Button variant="outline" onClick={exportToCSV}>
                <Download className="h-4 w-4 mr-2" />
                Export to CSV
              </Button>
            )}
          </div>

          <Tabs value={selectedBucket} onValueChange={(value) => setSelectedBucket(value as "A" | "B" | "C")}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="A">Bucket A (Rank #1)</TabsTrigger>
              <TabsTrigger value="B">Bucket B (Rank #2-3)</TabsTrigger>
              <TabsTrigger value="C">Bucket C (Rank #4+)</TabsTrigger>
            </TabsList>

            {(["A", "B", "C"] as const).map((bucket) => (
              <TabsContent key={bucket} value={bucket} className="space-y-4">
                <Alert>
                  <Award className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Bucket {bucket} Strategy:</strong>{" "}
                    {bucket === "A"
                      ? "Defend your #1 position from climbing competitors"
                      : bucket === "B"
                        ? "Push from #2-3 to claim the #1 spot"
                        : "Climb from bottom of page 1 into the Local 3-Pack"}
                  </AlertDescription>
                </Alert>

                <div>
                  <label className="text-sm font-medium mb-2 block">Subject Line:</label>
                  <div className="p-3 bg-gray-50 rounded-md text-sm font-mono">{emailTemplates[bucket].subject}</div>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Email Template:</label>
                  <Textarea value={emailTemplates[bucket].body} readOnly className="font-mono text-sm" rows={12} />
                </div>
              </TabsContent>
            ))}
          </Tabs>

          {emailPayloads.length > 0 && (
            <div className="mt-8 space-y-4">
              <h3 className="text-lg font-semibold">Generated Email Payloads</h3>

              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Client</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Cuisine</TableHead>
                      <TableHead>Rank</TableHead>
                      <TableHead>Top Competitors</TableHead>
                      <TableHead>Email Bucket</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {emailPayloads.map((payload, index) => (
                      <TableRow key={index}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{payload.client_name}</div>
                            <div className="text-sm text-gray-500">{payload.first_name}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {payload.area}, {payload.city}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{payload.top_cuisine}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={payload.client_rank === 1 ? "default" : "secondary"}>
                            #{payload.client_rank || "N/A"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div>
                              1. {payload.comp_1_name} (#{payload.comp_1_rank})
                            </div>
                            <div>
                              2. {payload.comp_2_name} (#{payload.comp_2_rank})
                            </div>
                            <div>
                              3. {payload.comp_3_name} (#{payload.comp_3_rank})
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{getBucketBadge(payload.email_bucket)}</TableCell>
                        <TableCell>
                          <Button size="sm" variant="outline" onClick={() => generateEmail(payload)}>
                            <Copy className="h-3 w-3 mr-1" />
                            Generate
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {generatedEmail && (
                <Card>
                  <CardHeader>
                    <CardTitle>Generated Email</CardTitle>
                    <CardDescription>Personalized email ready for outreach</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Textarea value={generatedEmail} readOnly className="font-mono text-sm" rows={15} />
                    <Button className="mt-4" onClick={() => navigator.clipboard.writeText(generatedEmail)}>
                      <Copy className="h-4 w-4 mr-2" />
                      Copy to Clipboard
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

"use client"

import {useState} from "react"
import {Card,CardContent,CardDescription,CardHeader,CardTitle } from "@/components/ui/card"
import {Button} from "@/components/ui/button"
import {Badge} from "@/components/ui/badge"
import {Table,TableBody,TableCell,TableHead,TableHeader,TableRow} from "@/components/ui/table"
import {Alert, AlertDescription} from "@/components/ui/alert"
import {Textarea} from "@/components/ui/textarea"
import {MapPin,Search,Clock,Database } from "lucide-react"

interface Competitor {
  name:string
  cuisine:string
  distance:number
  similarity_score:number
  osm_tags:string[]
  lat:number
  lon:number
}

export function CompetitorFinder() {
  const [selectedRestaurant,setSelectedRestaurant]=useState("Ramen Republic")
  const [competitors,setCompetitors]=useState<Competitor[]>([])
  const [overpassQuery, setOverpassQuery]=useState("")
  const [isLoading,setIsLoading]=useState(false)

  const sampleRestaurants=[
    { name:"Ramen Republic",city:"New Delhi",area:"Connaught Place",cuisine:"japanese" },
    { name:"Spice Garden",city:"Mumbai",area:"Bandra",cuisine:"indian" },
    { name:"Pizza Corner",city:"Bangalore",area:"Koramangala",cuisine:"italian" },
  ]

  const generateOverpassQuery=(restaurant: any)=>{
    const query=`[out:json][timeout:25];
(
  node(around:3500,28.6315,77.2167)["amenity"~"restaurant|fast_food|cafe"];
  way(around:3500,28.6315,77.2167)["amenity"~"restaurant|fast_food|cafe"];
);
out tags center;`

    setOverpassQuery(query)
  }

  const findCompetitors=async()=>{
    setIsLoading(true)

    
    await new Promise((resolve)=>setTimeout(resolve, 2000))

    
    const mockCompetitors: Competitor[] = [
      {
        name:"Tokyo Ramen House",
        cuisine:"japanese",
        distance:0.8,
        similarity_score:0.95,
        osm_tags:["cuisine=japanese","amenity=restaurant"],
        lat:28.632,
        lon:77.217,
      },
      {
        name:"Noodle Bar",
        cuisine:"japanese",
        distance:1.2,
        similarity_score:0.87,
        osm_tags:["cuisine=noodles", "amenity=fast_food"],
        lat:28.63,
        lon:77.218,
      },
      {
        name:"Sakura Sushi",
        cuisine:"japanese",
        distance:2.1,
        similarity_score:0.82,
        osm_tags:["cuisine=sushi","amenity=restaurant"],
        lat:28.628,
        lon:77.219,
      },
      {
        name:"Asian Fusion",
        cuisine:"asian",
        distance:1.8,
        similarity_score:0.65,
        osm_tags:["cuisine=asian","amenity=restaurant"],
        lat:28.629,
        lon:77.216,
      },
      {
        name:"Udon Express",
        cuisine:"japanese",
        distance:2.8,
        similarity_score:0.78,
        osm_tags:["cuisine=japanese","amenity=fast_food"],
        lat:28.625,
        lon:77.22,
      },
    ]

    setCompetitors(mockCompetitors)
    setIsLoading(false)
  }

  const getSimilarityBadge =(score: number) => {
    if (score>=0.8) return <Badge className="bg-green-100 text-green-800">High</Badge>
    if (score>=0.6) return <Badge className="bg-yellow-100 text-yellow-800">Medium</Badge>
    return <Badge className="bg-red-100 text-red-800">Low</Badge>
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Competitor Discovery</CardTitle>
          <CardDescription>Find similar competitors within 3.5km radius using OSM Overpass API</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {sampleRestaurants.map((restaurant, index) => (
              <Card
                key={index}
                className={`cursor-pointer transition-colors ${
                  selectedRestaurant===restaurant.name ? "ring-2 ring-blue-500" : ""
                }`}
                onClick={() => setSelectedRestaurant(restaurant.name)}
              >
                <CardContent className="p-4">
                  <div className="font-medium">{restaurant.name}</div>
                  <div className="text-sm text-gray-500 flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {restaurant.area}, {restaurant.city}
                  </div>
                  <Badge variant="outline" className="mt-2">
                    {restaurant.cuisine}
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="flex gap-4 mb-6">
            <Button onClick={()=>generateOverpassQuery(selectedRestaurant)}>
              <Database className="h-4 w-4 mr-2" />
              Generate Overpass Query
            </Button>
            <Button onClick={findCompetitors} disabled={isLoading}>
              <Search className="h-4 w-4 mr-2" />
              {isLoading ? "Finding Competitors..." : "Find Competitors"}
            </Button>
          </div>

          {overpassQuery && (
            <div className="mb-6">
              <label className="text-sm font-medium mb-2 block">Generated Overpass Query:</label>
              <Textarea
                value={overpassQuery}
                onChange={(e)=>setOverpassQuery(e.target.value)}
                className="font-mono text-sm"
                rows={8}
              />
            </div>
          )}

          <Alert className="mb-6">
            <Clock className="h-4 w-4" />
            <AlertDescription>
              <strong>Similarity Filter Logic:</strong> Same/similar cuisine tokens OR dish token overlap ≥1 within
              ~3.5km radius. Respectful pacing with 2-second delays between requests and 72-hour caching.
            </AlertDescription>
          </Alert>

          {competitors.length>0 && (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Competitor Name</TableHead>
                    <TableHead>Cuisine</TableHead>
                    <TableHead>Distance</TableHead>
                    <TableHead>Similarity</TableHead>
                    <TableHead>OSM Tags</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {competitors.map((competitor, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{competitor.name}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{competitor.cuisine}</Badge>
                      </TableCell>
                      <TableCell>{competitor.distance.toFixed(1)}km</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getSimilarityBadge(competitor.similarity_score)}
                          <span className="text-sm text-gray-500">
                            {(competitor.similarity_score * 100).toFixed(0)}%
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {competitor.osm_tags.map((tag, tagIndex) => (
                            <Badge key={tagIndex} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
